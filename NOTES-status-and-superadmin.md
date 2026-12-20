# Status Pages, Superadmin Console & Vendor Verification — Implementation Notes

Written up from the Selltns codebase so another team can replicate the same structure
in a different project with a different set of services.

**Our stack, for translation:** NestJS + Prisma + Postgres API (`apps/api`), Next.js App
Router frontend (`apps/web`), Firebase Auth for Google sign-in, Cloudflare R2 for object
storage, Brevo for transactional email, Vercel for domains, Sentry for errors.
Everything below is portable — swap the service names, keep the shapes.

---

# Part 1 — The status / health pages

There are **two** pages, and the split matters:

| Page | Lives in | What it is |
|---|---|---|
| `GET /health` on the API | `apps/api/src/health/` | The source of truth. Runs the real checks. Content-negotiates HTML or JSON. |
| `/health` on the web app | `apps/web/src/app/health/page.tsx` | A view over the API's JSON, styled in the real design system, plus one row for the frontend itself. |

## 1.1 The core idea: check *liveness*, not *config presence*

The single most important decision. A status page that only asserts "the env var is
set" tells you nothing — the credential can be revoked, the bucket deleted, the DB
unreachable, and it still shows green. Every check here does a real round trip:

- **Database** — `SELECT 1` through the ORM.
- **Object storage** — `HeadBucket` against the bucket with the real credentials.
- **Transactional email** — an *authenticated* call to the provider's account endpoint (`GET /v3/account` with the API key). A 200 proves the key is live, not just present.
- **Domain/hosting provider** — an authenticated project-lookup call with the API token.
- **Auth SDK (Firebase)** — a *structural* check (`getApps().length > 0`), deliberately, because verifying a real Google ID token needs a token we don't have. When you can't do a live check, do the strongest structural one and say so in a comment.
- **Error tracking (Sentry)** — config presence only, and it's marked optional.

## 1.2 Three states, not two

`type CheckStatus = 'ok' | 'warn' | 'error'`

The `warn` state is what makes this useful in practice. It means **"working, but on a
dev fallback that must not be running in production."** Example details we return:

- `"Not configured — falling back to local disk (fine for dev, not production)"`
- `"Not configured — writing emails to disk (fine for dev, not production)"`
- `"Not configured — using manual DNS verification (no automatic TLS)"`

So a local dev machine shows amber (correctly), and production showing amber is an
immediate, visible signal that something wasn't wired up at deploy time. Overall status
rolls up worst-wins:

```ts
export function overallStatus(results: HealthCheckResult[]): CheckStatus {
  if (results.some((r) => r.status === 'error')) return 'error';
  if (results.some((r) => r.status === 'warn')) return 'warn';
  return 'ok';
}
```

## 1.3 The check-runner shape

Every check returns the same record, so the UI is a dumb loop and adding a service is a
one-line change:

```ts
export interface HealthCheckResult {
  name: string;        // human label: "Product media storage (R2)"
  status: CheckStatus;
  detail: string;      // short diagnostic sentence
  ms: number;          // how long this check took
}
```

The service holds a list of `[name, runner]` pairs and runs them **all in parallel**,
each with its **own 3-second timeout**, each individually try/caught so one blowing up
can't take the page down:

```ts
const CHECK_TIMEOUT_MS = 3000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms)),
  ]);
}

async runChecks(): Promise<HealthCheckResult[]> {
  const checks: [string, () => Promise<CheckOutcome> | CheckOutcome][] = [
    ['Database (Postgres)', () => this.checkDatabase()],
    ['Product media storage (R2)', () => this.checkR2(false)],
    ['Verification document storage (R2)', () => this.checkR2(true)],
    ['Transactional email (Brevo)', () => this.checkBrevo()],
    ['Google sign-in (Firebase)', () => this.checkFirebase()],
    ['Custom domains (Vercel)', () => this.checkVercel()],
    ['Error tracking (Sentry)', () => this.checkSentry()],
  ];

  return Promise.all(checks.map(async ([name, run]) => {
    const start = Date.now();
    try {
      const outcome = await run();
      return { name, ...outcome, ms: Date.now() - start };
    } catch (err) {
      return { name, status: 'error' as const, detail: errorMessage(err), ms: Date.now() - start };
    }
  }));
}
```

Each individual check *also* catches internally and returns a `status: 'error'` outcome
with a readable detail (`` `Configured but unreachable — ${errorMessage(err)}` ``). The
outer catch is the backstop for anything unexpected.

## 1.4 One endpoint, two representations

The controller content-negotiates on the `Accept` header — HTML for a human glancing at
it, JSON for a monitor or the frontend:

```ts
@Get()
async getHealth(@Req() req: Request, @Res() res: Response) {
  const start = Date.now();
  const results = await this.healthService.runChecks();
  const status = overallStatus(results);
  const totalMs = Date.now() - start;
  const httpStatus = status === 'error' ? 503 : 200;   // warn is still a 200

  if ((req.headers.accept ?? '').includes('application/json')) {
    res.status(httpStatus).json({ status, checkedAt: new Date().toISOString(), totalMs, checks: results });
    return;
  }
  res.status(httpStatus)
     .set('Content-Type', 'text/html; charset=utf-8')
     .send(renderHealthPage({ status, results, totalMs }));
}
```

Note: **`warn` returns 200.** Only a hard `error` returns 503. Amber is informational,
not an outage.

## 1.5 Security posture of a public status page

It's **public and unauthenticated by design** — a status page you need a session to
read is useless exactly when you need it. The rule that makes that safe:

> Reveal pass/fail plus a short diagnostic sentence. Never credentials, never a full
> stack trace, never internal hostnames.

That's why `detail` is always a hand-written sentence with at most `err.message`
appended, never the error object.

## 1.6 The warning we wrote into the deploy runbook

Worth copying verbatim into yours:

> **Don't** wire `/health` up as the platform's own liveness/health-check target. It
> round-trips to third-party APIs with a 3s timeout each, so an email-provider blip
> could make the platform think the whole app is down and restart it. It's a diagnostic
> page for humans and an uptime monitor, not a liveness probe.

If you need a liveness probe, add a separate trivial `/ping` that returns 200
unconditionally.

## 1.7 Rendering the API's own HTML with no view engine

Our API is a plain NestJS service with no templating engine, so the two human-facing
pages (`/` landing and `/health`) are **hand-built template strings** in
`common/brand-page.ts` — a shared `brandPage({ title, bodyHtml })` shell holding the
`<head>`, fonts, CSS custom properties, an inline SVG logo mark, and a footer credit.
Colors, fonts and logo are copied from the frontend's design system on purpose, so the
API doesn't read as a bare stub of a different product. Same technique already used for
the HTML email templates.

If your API has a view engine, use it — the point is only that the API's status page
should look like it belongs to the product.

## 1.8 The frontend status page

`apps/web/src/lib/health.ts` fetches the API's `/health` **directly, server-side, not
through the app's usual API proxy or client**:

```ts
export async function getApiHealth(): Promise<ApiHealth | null> {
  try {
    const res = await fetch(`${API_URL}/health`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    return (await res.json()) as ApiHealth;
  } catch {
    return null;
  }
}
```

Two deliberate details:

1. **Direct call, `cache: "no-store"`** — so the page reflects reality even if the app's
   normal API plumbing is broken. A status page must not depend on the thing it reports on.
2. **`null` vs. a 503 body are different failures.** `null` means the API couldn't be
   reached at all (DNS/network/timeout) and the page says *"Couldn't reach the API."* A
   503 with a valid body parses fine and renders as a normal red check list. Collapsing
   those two is a real loss of information when debugging.

The page itself is a Server Component: overall pill, a "Web app" section with one row for
the frontend (always green — if it renders, it's up) showing the build label, then an
"API" section looping over `apiHealth.checks`. `AbortSignal.timeout(6000)` on the web side
sits comfortably above the API's internal 3s per-check budget.

The `HealthCheckResult` shape is **duplicated by hand** on the web side because we have
no shared package between the two apps — with a comment on both sides saying to keep
them in sync. If you have a shared types package, put it there instead.

## 1.9 Consistent status colors, everywhere

Green = ok/verified, amber = warn/pending, red = error/rejected. That mapping is fixed
across the whole product — status page, superadmin console, storefront badges. Even in
the superadmin console, whose chrome is violet, the *semantic* status colors are
explicitly overridden back to green/amber/red rather than inheriting the theme.

## 1.10 Checklist to port Part 1

- [ ] `HealthCheckResult` + `CheckStatus` types, `overallStatus()` roll-up.
- [ ] One `checkX()` per external dependency, each doing a real authenticated round trip; return `warn` for "on a dev fallback."
- [ ] Parallel execution, per-check timeout, per-check try/catch.
- [ ] Content-negotiated controller: JSON for monitors, HTML for humans; 503 only on `error`.
- [ ] Frontend page fetching that JSON server-side, no-store, distinguishing unreachable from degraded.
- [ ] Runbook note: do **not** use as the platform liveness probe.
- [ ] Deploy checklist line: "`https://api.yourdomain.com/health` shows *All systems operational*."

---

# Part 2 — The superadmin console

## 2.1 What it is

A **platform-level** admin product at `/superadmin`, completely separate from the
tenant-level admin at `/admin`. Superadmins are not members of any tenant; they don't
have a role inside anyone's store. What they can do:

- **Overview** — platform stats: store count, order count, GMV, pending verification count, signups-per-day for the last 30 days.
- **Verifications** — list/filter applications, open one, view the submitted ID documents, approve or reject with a reason.
- **Stores** — search stores, open one, see its owner, suspend/unsuspend it with a reason, directly verify/unverify its owner.
- **Admins** — list superadmins, invite another by email (sends them an email).
- **Billing** (added later, same pattern) — platform payment methods, review vendors' upgrade requests, set a tenant's plan.

## 2.2 The five rules that make it safe

These are the load-bearing decisions. Everything else is UI.

**Rule 1 — A separate table is the *only* way in. No self-registration, ever.**

```prisma
model SuperAdmin {
  id         String    @id @default(cuid())
  email      String    @unique
  name       String?
  invitedAt  DateTime  @default(now()) @map("invited_at")
  acceptedAt DateTime? @map("accepted_at")
  createdAt  DateTime  @default(now()) @map("created_at")
  @@map("super_admins")
}
```

Login = verify a Google ID token → look the email up in this table → **if it's not
there, no session is issued, full stop.** There is no signup route, no "request access,"
no role flag on the user table that could be flipped by some other code path.

**Rule 2 — Superadmin sessions are a different session space from tenant sessions.**

Same JWT secret, but the payload carries `kind: 'SUPERADMIN'` and has **no
`tenantId`/`role`**, so it is structurally not a valid tenant session. Both guards
enforce the separation in *both* directions:

```ts
// superadmin-session.guard.ts
const payload = await this.jwtService.verifyAsync<SuperAdminSessionPayload>(token);
if (payload.kind !== 'SUPERADMIN') throw new UnauthorizedException('Invalid or expired session');
request.superAdmin = payload;

// jwt-auth.guard.ts (the tenant guard)
// Superadmin tokens are a distinct, non-tenant session space — reject them here
// even though the signature is valid, so the two never become interchangeable.
if (payload.kind === 'SUPERADMIN') throw new UnauthorizedException('Invalid or expired session');
```

The superadmin guard is **deliberately parallel to, not a subclass of / reuse of**, the
tenant guard. Slight duplication, zero chance of one silently accepting the other.

**Rule 3 — Different cookie name.**

`superadmin_session` vs. `admin_session`, so someone signed into both in the same
browser never has one clobber the other. HttpOnly, SameSite=Lax, path `/`, 7-day maxAge —
matching the JWT's own `expiresIn: '7d'`.

**Rule 4 — Error messages leak nothing.**

```ts
class NotAuthorizedException extends ForbiddenException {
  constructor() {
    super({ code: 'NOT_AUTHORIZED',
            message: 'This Google account is not authorized for the superadmin dashboard.' });
  }
}
```

Identical message whether the email is unknown, is a normal vendor, or was removed as a
superadmin. It never confirms whether an account exists anywhere in the system.

**Rule 5 — The first superadmin is bootstrapped by a dedicated script, not the seed.**

This started life inside `prisma/seed.ts` next to demo fixtures, and we pulled it out —
that placement blurred an important distinction. Bootstrapping the first admin isn't
optional demo data; it's the **only** way anyone ever gets in.

```ts
// prisma/bootstrap-superadmin.ts — run via `npm run bootstrap:superadmin`
const FIRST_SUPERADMIN_EMAIL = 'first.admin@example.com';
await prisma.superAdmin.upsert({
  where: { email: FIRST_SUPERADMIN_EMAIL },
  update: {},
  create: { email: FIRST_SUPERADMIN_EMAIL },
});
```

Idempotent, independent of `prisma db seed` (which is demo fixtures only and must never
run against production), and **safe and expected to run in production** once, right
after the first deploy. Everyone after the first is invited from inside the console.

## 2.3 Backend layout

```
apps/api/src/superadmin/
  superadmin-session.guard.ts        # SuperAdminGuard + SuperAdminSessionPayload
  current-superadmin.decorator.ts    # @CurrentSuperAdmin() param decorator
  superadmin-auth.controller.ts      # POST /superadmin/auth/google, GET /superadmin/auth/me
  superadmin-auth.service.ts         # allowlist lookup + token issue
  superadmin.controller.ts           # every /superadmin/* route, guarded at class level
  superadmin.service.ts              # overview, verifications, tenants, users, admins
  superadmin.module.ts
```

The guard is applied **once, at the class level**, so no route can be added
unprotected by accident:

```ts
@Controller('superadmin')
@UseGuards(SuperAdminGuard)
export class SuperAdminController { ... }
```

Login on `POST /superadmin/auth/google`: verify the Google ID token with the shared
Firebase verifier (same Firebase project as the vendor login — the *allowlist table* is
what differs, not the identity provider), look up the `SuperAdmin` row, stamp
`acceptedAt` on first successful login, sign a `{ sub, email, kind: 'SUPERADMIN' }` JWT.

The auth service is the only place the Firebase verifier is reused across the two login
paths — it's exported from the auth module for exactly that reason.

## 2.4 Frontend layout

```
apps/web/src/
  app/superadmin/login/page.tsx                    # standalone Google-login screen
  app/superadmin/(dashboard)/layout.tsx            # auth gate + shell
  app/superadmin/(dashboard)/page.tsx              # overview
  app/superadmin/(dashboard)/verifications/[id]/   # list + review detail
  app/superadmin/(dashboard)/stores/[id]/          # list + store detail
  app/superadmin/(dashboard)/admins/page.tsx
  app/api/superadmin-auth/google/route.ts          # exchanges idToken -> sets cookie
  app/api/superadmin/[...path]/route.ts            # authenticated catch-all proxy
  lib/superadmin-session.ts                        # cookie read/write/clear
  lib/superadmin-api-server.ts                     # Server Component reads (direct to API)
  lib/superadmin-api.ts                            # Client Component writes (via proxy)
  lib/get-superadmin-me.ts                         # cached session check
  components/superadmin/*                          # shell, nav, badges, action buttons
```

**The auth gate is one route-group layout.** Every page under `(dashboard)` is protected
by this and nothing else:

```tsx
export default async function SuperAdminDashboardLayout({ children }) {
  const me = await getSuperAdminMe();
  if (!me) redirect("/superadmin/login");
  return <SuperAdminShell admin={me}>{children}</SuperAdminShell>;
}
```

`getSuperAdminMe()` is wrapped in React's `cache()` so the layout and any page in the
same render share one call. It returns `null` on any non-OK response rather than
throwing, so an expired token cleanly redirects to login instead of 500ing.

**Two data paths, on purpose:**

- *Reads, in Server Components* → `superadmin-api-server.ts` calls the API **directly**
  with the token from the cookie. A Server Component can't fetch its own app's relative
  proxy route on initial render.
- *Writes, from Client Components* → `superadmin-api.ts` calls the same-origin
  `/api/superadmin/*` **proxy**, which reads the HttpOnly cookie server-side and attaches
  the Bearer token. This is what keeps the token out of client JS entirely.

The proxy is a `[...path]` catch-all forwarding method, query string, content-type and
body through, returning 401 immediately if there's no cookie. Detail pages that need the
same record for both `generateMetadata` and the page body wrap that fetch in `cache()`.

## 2.5 Make it look like a different product

This one is cheap and worth doing. The superadmin console has its own **dark violet**
theme, applied by putting `dark superadmin-scope` on the shell's root element, with
`.superadmin-scope` overriding the CSS custom properties (`--background: #0b0b12`,
`--primary: #6d5ae0`, …) and defined *after* `.dark` so it wins at equal specificity.

Plus a distinct mark (a shield in a "HUD" frame) and a mono, letter-spaced `SUPERADMIN`
eyebrow. The point is that a superadmin holding both consoles open can never be confused
about which one they're acting in — a mis-click here affects the whole platform, not one
store. Semantic status colors stay green/amber/red regardless of the violet chrome.

## 2.6 Honest numbers on the overview

Our seeded demo tenant is real data in the database (it powers a live public demo
storefront), but it isn't an actual store — so it's excluded by ID from every overview
count, the GMV sum, and the store list. If you have fixture/internal tenants, exclude
them explicitly and leave a comment saying why, or your platform metrics quietly lie.

## 2.7 Checklist to port Part 2

- [ ] `SuperAdmin` allowlist table with `invitedAt` / `acceptedAt`.
- [ ] Parallel login route: verify identity provider token → allowlist lookup → issue a `kind: 'SUPERADMIN'` token. No signup route.
- [ ] Separate guard; **both** guards reject the other's token kind.
- [ ] Separate cookie name; HttpOnly; maxAge matching token expiry.
- [ ] Generic, non-enumerating "not authorized" message.
- [ ] `bootstrap-superadmin` script, separate from seed, idempotent, documented in the deploy runbook as a required step.
- [ ] Class-level guard on the console controller.
- [ ] Route-group layout as the single auth gate; `cache()`d `me` lookup.
- [ ] Server-read-direct / client-write-through-proxy split.
- [ ] Visually distinct theme so it's never mistaken for the tenant admin.
- [ ] Exclude fixture tenants from platform stats.

---

# Part 3 — The verification process

## 3.1 What problem it solves

Vendors sell to strangers over WhatsApp/social and take direct mobile-money payments.
Buyers have no way to know a store is run by a real, identifiable person. A **Verified**
badge — issued only after a human at the platform has looked at a government ID — is the
trust signal. Its most concrete effect: on the payment page, a verified vendor's stern
scam warning is **replaced** by a green "Verified vendor" panel.

Adapt the *documents* to your market (we use the Ghana Card); the flow is the same.

## 3.2 Data model

```prisma
enum VerificationStatus        { NONE PENDING VERIFIED REJECTED }   // on Tenant
enum VerificationRequestStatus { PENDING APPROVED REJECTED }        // on the application

model VerificationRequest {
  id                     String   @id @default(cuid())
  tenantId               String   @unique @map("tenant_id")   // ONE row per tenant
  legalName              String   @map("legal_name")
  ghanaCardNumber        String   @map("ghana_card_number")
  idPhotoKey             String   @map("id_photo_key")        // opaque storage key, NOT a URL
  selfiePhotoKey         String?  @map("selfie_photo_key")
  status                 VerificationRequestStatus @default(PENDING)
  rejectionReason        String?  @map("rejection_reason")
  reviewedBySuperAdminId String?  @map("reviewed_by_super_admin_id")
  reviewedAt             DateTime? @map("reviewed_at")
  submittedAt            DateTime @default(now()) @map("submitted_at")
  tenant Tenant @relation(fields: [tenantId], references: [id])
}
```

Three modelling decisions worth copying:

1. **`@unique` on `tenantId` — one application row per tenant.** A rejected vendor
   resubmits by **overwriting** the same row (upsert, clearing `rejectionReason`,
   `reviewedBy*`, `reviewedAt` and resetting `submittedAt`), so there is always exactly
   one *current* application and no ambiguity about which one a reviewer is looking at.
   If you need a full audit trail, add an append-only history table alongside — don't
   turn this into a multi-row queue.
2. **Photos are stored as opaque keys, never URLs.** Nothing in the schema or any API
   response can be pasted into a browser.
3. **Denormalized status on both `Tenant` and `User`.** `Tenant.verificationStatus` is
   the fast field every storefront render and badge check already reads;
   `User.verified` is the truth about the person. The approval path keeps them in sync
   inside a transaction.

## 3.3 Verification belongs to the *person*, not the shop

Our most consequential decision here. A vendor can run several shops under one account.
They shouldn't have to photograph their ID once per shop, and a buyer shouldn't see a
badge on one of their stores but not another.

So approving an application resolves the applying tenant's **OWNER**, marks that
*user* verified, and **cascades onto every tenant that user owns**, in one transaction:

```ts
private async verifyUser(userId: string) {
  const ownedMemberships = await this.prisma.tenantMembership.findMany({
    where: { userId, role: 'OWNER' },
    include: { tenant: { select: { id: true, name: true } } },
  });

  const now = new Date();
  await this.prisma.$transaction([
    this.prisma.user.update({ where: { id: userId }, data: { verified: true, verifiedAt: now } }),
    ...ownedMemberships.map((m) =>
      this.prisma.tenant.update({
        where: { id: m.tenantId },
        data: { verificationStatus: 'VERIFIED', verifiedAt: now },
      })),
  ]);

  // one email listing every shop that just became verified
}
```

`unverifyUser()` is the exact mirror (back to `NONE`, timestamps nulled). Both are
private helpers shared by two entry points: approving an application, and the direct
"verify this owner" button on a store's detail page.

## 3.4 Private storage — a separate bucket, no public URL, ever

ID documents do **not** go in the public media bucket. There is a second storage service
with a deliberately reduced interface:

```ts
export const PRIVATE_STORAGE_SERVICE = Symbol('PRIVATE_STORAGE_SERVICE');

// Unlike StorageService, there is deliberately no `publicUrl()` here — these objects
// (ID scans, selfies) are never given a public or semi-public link. The only way bytes
// come back out is getObject(), called server-side from behind SuperAdminGuard.
export interface PrivateStorageService {
  putObject(key: string, body: Buffer, contentType: string): Promise<void>;
  deleteObject(key: string): Promise<void>;
  getObject(key: string): Promise<{ buffer: Buffer; contentType: string }>;
}
```

**Omitting `publicUrl()` from the interface is the enforcement mechanism** — no code
anywhere can produce a link to these bytes, because the method doesn't exist. Not a
convention, a type error.

Implementation is chosen by a provider factory: a separate private bucket (same account
and credentials, different bucket, no public access and no custom domain attached) when
configured, otherwise local disk with a loud startup warning that it must not run in
production. The provider is **exported** from the verification module and imported by
the superadmin module, so the review side reads back through the same single
implementation rather than a duplicated factory.

Reviewers see the images through an authenticated streaming route — bytes proxied
through the API, never a redirect to storage:

```ts
@Get('verifications/:id/photo/:kind')       // guarded at class level
async getVerificationPhoto(@Param('id') id, @Param('kind') kind, @Res() res) {
  if (kind !== 'id' && kind !== 'selfie') throw new BadRequestException('kind must be "id" or "selfie"');
  const { buffer, contentType } = await this.superAdminService.getVerificationPhoto(id, kind);
  res.set('Content-Type', contentType);
  res.set('Cache-Control', 'private, no-store');   // never cached by a proxy or CDN
  res.send(buffer);
}
```

The review page just renders `<img src={`/api/superadmin/verifications/${id}/photo/id`} />`,
which goes through the same-origin superadmin proxy and picks up the HttpOnly cookie.

## 3.5 Submission (vendor side)

`POST /verification`, guarded **owner-only** — this is the owner's personal identity
data; a manager or staff member has no business submitting or viewing it on their behalf:

```ts
@Controller('verification')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER')
```

Server-side validation, in order, each with a message written for the vendor rather than
for a developer:

1. Legal name required and trimmed.
2. ID number normalized (`trim().toUpperCase()`) and format-checked against a regex —
   `/^GHA-\d{9}-\d$/` for us — with the error stating the expected shape:
   *"Enter a valid Ghana Card number, in the form GHA-000000000-0."*
3. ID photo required; MIME type checked against the shared allowed-image list.
4. **409 Conflict if an application is already `PENDING`** — you can't resubmit while
   under review.
5. Both images run through the same image-processing pipeline as the rest of the app and
   are stored normalized as WebP under a deterministic key,
   `verification/{tenantId}/id-photo.webp`.
6. `VerificationRequest` upsert **and** `Tenant.verificationStatus = 'PENDING'` in one
   transaction.

Upload is multipart via `XMLHttpRequest` rather than `fetch`, because we want a real
upload progress bar; it posts through the existing authenticated admin proxy, which
already forwards multipart bodies untouched.

The vendor-side form follows our house rule for uploads: **stage a local preview first
(`URL.createObjectURL`), upload only on an explicit submit click** — never on file
selection — with a clear/remove control that revokes the object URL.

## 3.6 Review (superadmin side)

The review page shows legal name, ID number (monospace), owner email, both photos, any
previous rejection reason, and the status badge. Then:

- **Approve** — 404 if missing, **409 if already reviewed** (guards against two admins
  double-acting), stamps `status: 'APPROVED'`, `reviewedBySuperAdminId`, `reviewedAt`,
  then runs the cascade in 3.3 and emails the vendor listing every shop now verified.
- **Reject** — **a reason is mandatory** (400 without one). Stores it, sets the tenant
  back to `REJECTED`, and emails the vendor the reason with a note that they can fix it
  and resubmit any time. That stored reason is what the vendor sees on their own
  verification page, and it's shown to the next reviewer as "Last rejection reason."

Both actions record **who** reviewed it, from the session (`superAdmin.sub`) — never
from the request body. Emails are fire-and-forget with a logged failure: a mail-provider
outage must not roll back an approval.

## 3.7 Where the badge shows up

Once `Tenant.verificationStatus === 'VERIFIED'`:

- storefront header and footer,
- the vendor's story/about page,
- the order tracking page,
- the OG/link-preview image,
- and the payment page, where the scam-warning panel is **replaced** by the green
  verified panel.

The badge component is trivial and carries a `title` explaining what it means:
*"Selltns has verified this vendor's identity."*

Related moderation control, same console: **suspension.** `Tenant.suspended` +
`suspendedAt` + `suspendedReason`; the storefront layout short-circuits to a neutral
"This store is unavailable" screen. The `suspendedReason` is deliberately **not** shown
to shoppers — it's an internal note surfaced to the vendor in their own dashboard.

## 3.8 Checklist to port Part 3

- [ ] `VerificationRequest` with `@unique` tenant/account id; resubmit = overwrite.
- [ ] Denormalized status on the tenant record for cheap badge reads.
- [ ] Verify the **person**, cascade to everything they own, in a transaction.
- [ ] A private storage service **with no `publicUrl()` method**, backed by a separate non-public bucket.
- [ ] Authenticated byte-streaming review route with `Cache-Control: private, no-store`.
- [ ] Owner-only submission; server-side format validation with vendor-facing messages; 409 while pending.
- [ ] Mandatory rejection reason, stored, emailed, and shown back to both vendor and next reviewer.
- [ ] Record the reviewing admin's id from the session.
- [ ] 409 on re-reviewing an already-reviewed application.
- [ ] Emails fire-and-forget with logged failures.
- [ ] Badge everywhere the vendor's identity is asserted, especially the payment step.

---

# Part 4 — Porting order

If I were doing this again in a new project, in this order:

1. **`/health` on the API** — smallest, immediately useful, and it makes every later
   integration debuggable. Half a day.
2. **`bootstrap-superadmin` script + `SuperAdmin` table + the two guards.** Get the
   session separation right before building any UI on top of it.
3. **The superadmin route group** — auth-gate layout, shell, distinct theme, overview
   page. Everything after this is just more pages in the same frame.
4. **Private storage service** (the interface without `publicUrl()`), before anything
   that handles identity documents.
5. **Verification submit → review → approve/reject**, with the cascade.
6. **The web `/health` page**, once the API health JSON has settled.

Things I'd flag before you start:

- Decide **early** whether verification attaches to the account or the tenant. Changing
  it later means a migration plus reworking every badge read.
- Decide **early** whether a separate admin table or a role flag. We're confident the
  separate table is right: it means no code path on the normal user model can ever
  escalate someone to platform admin.
- The two duplicated guards and the hand-mirrored health types are **intentional**
  duplication. Both are places where "DRY it up" makes the system worse.
