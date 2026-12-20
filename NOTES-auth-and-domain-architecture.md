# Auth + Custom Domain Architecture — Notes for Replicating Elsewhere

How this repo (Next.js `apps/web` + NestJS `apps/api`, multi-tenant, custom domains per tenant)
gets auth and multi-domain routing to work cleanly. Written up so the same shape can be
reproduced in a different project without re-learning the lessons that cost real bugs here.

## The one core idea everything else follows from

**The API is completely cookie-blind. The frontend app is the only thing that ever touches a
cookie, and it always mints that cookie against whatever host the browser is currently on.**

This single decision is what makes custom domains, CORS, and session handling all "just work"
without special-casing. Once you commit to it, most of the usual multi-tenant-auth headaches
(cookie `domain=` wildcarding, cross-origin credentialed CORS, "which domain owns the session")
don't come up at all.

Concretely:
- NestJS API never sets `Set-Cookie`. Every auth endpoint (`/auth/google`, `/auth/register`,
  `/auth/switch`) returns a signed JWT in the **JSON body**, nothing else.
- Next.js Route Handlers (`app/api/auth/*/route.ts`) are the only thing that calls
  `cookies().set(...)`, and they do it as an **httpOnly, first-party cookie with no `domain`
  attribute** — a host-only cookie, scoped to whatever host that request came in on.
- Every other authenticated call from the frontend goes through a **BFF proxy route**
  (`app/api/admin/[...path]/route.ts`) that reads the httpOnly cookie server-side and
  re-attaches it as `Authorization: Bearer <token>` when calling the real API. Browser JS never
  holds, reads, or sends the JWT itself.
- The only requests that go **browser → API directly, cross-origin** are unauthenticated public
  storefront calls (product listings, checkout, tracking). Those carry no credentials, so CORS
  can safely be `origin: true` with `credentials` left off entirely — permissive origin, no
  credentials, no contradiction. (An earlier version of this locked CORS to one static origin
  with `credentials: true`, which quietly broke every customer's custom domain — see pitfalls.)

If you build a new project this way, write this down as the invariant on day one: **JWT lives
in an httpOnly cookie owned by the frontend app; the backend API only ever sees a Bearer
header; nothing outside a server-side Route Handler ever touches the raw token.**

## Auth provider

Firebase Auth, Google Sign-In only — no passwords, no separate email-verification step (Google's
`email_verified` claim is trusted directly and required on every login). This is an
**allowlist model, not open signup**: a Google account only gets in if a `User`/membership row
already exists for that email (via an invite, or the one endpoint that creates a brand-new
tenant + owner from scratch). If you don't want open registration, this pattern — verify the
identity provider's token, then check your own allowlist table, reject with a generic
"not allowed" if absent — is worth copying directly; it keeps auth and authorization cleanly
separated (Firebase proves *who*, your own membership table decides *whether*).

Session JWT: long-lived (7 days), signed with a single shared secret, **no refresh token**. The
payload is small and intentionally scoped to one tenant at a time: `{ sub, email, tenantId,
role }`. Re-scoping to a different tenant a user belongs to ("switch space") isn't done by
mutating the token — it's a dedicated endpoint that mints a **brand new JWT** for the new
tenant, and the frontend just overwrites its one cookie with it, then does a client-side
`router.refresh()` so server components re-render against the new session. No token diffing, no
client-side session cache to invalidate — because the token never lived in JS to begin with,
"update the session" is just "the cookie has a different value now."

## Two authorization layers, and where each one actually enforces anything

1. **Role guard on the API** — the real enforcement point. A `@Roles('OWNER', ...)` decorator +
   guard checks `request.user.role` (from the verified JWT) against an allow-list, throws
   `Forbidden` otherwise. Applied at controller-class level when a whole resource is one tier
   (e.g. team management is OWNER-only end to end), or per-method when it varies within a
   resource (reads open to any role, writes restricted).
2. **UI-side role check on the frontend** — same role matrix, re-implemented as a
   `requireRole()` helper called from server-rendered pages, purely so a MANAGER doesn't even
   see a page they can't act on. This is explicitly *not* the security boundary — it's UX. If
   you skip the API-side guard and only do this, you have nothing. Worth stating out loud in a
   new project so nobody "forgets" the backend half because the frontend already redirects.

A related, easy-to-miss detail worth copying deliberately: **guarded endpoints must derive
`tenantId` from the verified JWT, never trust a client-supplied `tenantId` in the request body**,
even if the frontend still happens to send one (harmless as dead weight, dangerous if a route
ever forgets to override it). This codebase had a real incident where admin routes were
reachable with no token at all, just a client-supplied tenant ID — worth treating as a checklist
item during initial buildout, not something to catch later in review: *every mutating route,
does it ignore the client's tenantId and use `request.user.tenantId` instead?*

## Two completely separate token spaces, if you have a superadmin console

This app has a platform-level superadmin console (support staff managing all tenants) alongside
per-tenant vendor auth. Rather than reusing the tenant role system with a fake "SUPERADMIN"
tenant, it's a **fully parallel system**: separate login endpoint, separate table (not `User`),
separate payload shape (`{ sub, email, kind: 'SUPERADMIN' }` — no `tenantId`/`role` at all),
separate cookie name on the frontend, separate BFF proxy route. It reuses the same JWT secret
and the same identity-verification service (same Firebase project), which is fine, but it means
the *only* thing preventing a tenant token and a superadmin token from being interchangeable is
an explicit `payload.kind === 'SUPERADMIN'` check in both guards, in both directions. That's a
soft spot worth flagging if you copy this shape: it works because both guards were written
carefully, but nothing stops a future route from skipping the check. If starting fresh and you
want a stronger guarantee than "we remembered to check a field," use a different signing secret
per token space so a mismatched token fails signature verification outright, not just a
discriminator check.

## Custom domain routing

No `middleware.ts` in this Next version — same role, different filename (`proxy.ts`), but the
mechanism generalizes to any Next.js middleware setup. Full request path for a browser hitting
a vendor's own domain:

1. Every request passes through the proxy first. It reads the `Host` header.
2. If the host matches the platform's own domain (or `localhost`/`*.vercel.app` during dev) →
   do nothing, request proceeds normally.
3. Otherwise, call the API: `GET /tenants/by-custom-domain/:host` → looks up a tenant where
   `customDomain === host AND domainVerified === true`. **Only verified domains resolve** —
   an added-but-unverified custom domain simply falls through to "not a custom domain," never a
   broken 404 page.
4. On a match, **rewrite** (not redirect — invisible to the browser, URL bar stays on the
   vendor's own domain) the path to prepend the tenant's slug, and stamp a request header
   (e.g. `x-custom-domain: 1`) marking this as a *confirmed, verified* custom-domain request.
5. Everything downstream — server components building internal links, metadata routes, nav —
   reads that one stamped header to decide "am I on a custom domain," rather than re-deriving it
   independently from the host. **This is the single most important lesson from this codebase's
   history**: a component that re-checked the host itself (instead of trusting the proxy's
   stamped header) drifted out of sync with the proxy's own logic and broke nav sitewide when a
   config value didn't exactly match production. One source of truth, stamped once, trusted
   everywhere — don't let a second piece of code re-derive the same fact a different way.
6. Because the rewrite already silently prepends the slug, every hand-written internal link in
   the app needs to know whether it's currently rendering under a custom domain (bare path) or
   the platform domain (slug-prefixed path) — build one small helper (`storeHref(slug,
   isCustomDomain, path)`) and route every single internal link through it from day one. Retrofitting
   this after the fact, into every product card/nav link/cart link, is exactly what happened
   here and took multiple follow-up fixes.

## Domain verification/provisioning — make it a pluggable interface immediately

Verifying a vendor's custom domain (checking DNS actually points where you told them to, and —
in production — provisioning TLS for it) is implemented behind a small interface
(`addDomain`/`getStatus`/`removeDomain`), with two implementations selected by which env vars
are present:
- A **zero-dependency DNS-lookup fallback** for local/dev — just does a raw `dns.resolve4`/
  `resolveCname` check against the record you told the vendor to create, no external API calls,
  no TLS provisioning (loud warning logged if this ever runs in production).
- A **real hosting-provider implementation** for production (this app uses Vercel's Domains
  API) — actually registers the domain on the deployment, provisions TLS, and reports real
  DNS-live config state.

Verification is **on-demand, not push**: no cron job, no webhook — the vendor clicks "check
status" (or it re-checks on page load), which live-queries the provider and updates a
`domainVerified` boolean. Simple, no infra to babysit, and fine for a "add your domain, wait a
few minutes, click check" UX. Worth copying directly if you don't need instant activation.

## Firebase-specific gotchas worth pre-empting

Two real production incidents here, both worth just building the fix in from the start rather
than discovering them the hard way:
- **Force `browserLocalPersistence` explicitly, and `await` it before calling
  `signInWithPopup`.** Firebase's default IndexedDB-backed persistence has a real SDK bug where
  a concurrent tab/connection can force-close the IndexedDB connection mid-write, silently
  rejecting the sign-in *even after Google's own OAuth handshake already succeeded* — the user
  sees a generic failure with no useful error, right after a visibly successful Google popup.
- **Never let a sign-in failure fail silently.** Log the raw provider error code
  (`auth/unauthorized-domain`, `auth/popup-closed-by-user`, etc.) to your error tracker, not just
  a generic toast — `auth/unauthorized-domain` in particular is the single most common
  "login does nothing in production" cause (forgetting to add the prod domain to Firebase
  Console → Authorized Domains), and it's undiagnosable without the real error code surfaced
  somewhere.

## Sequencing, if building this fresh in a new project

1. Backend: identity-provider token verification + your own allowlist/membership table +
   JWT issuance (body only, never a cookie) + a role guard that trusts the verified token's
   claims, never a client-supplied tenant ID.
2. Frontend: the BFF proxy pattern — one Route Handler per auth action that mints the httpOnly
   cookie, one catch-all proxy route that reattaches it as a Bearer header for every other
   authenticated call. Get this right before building any admin UI on top of it.
3. Frontend: server-side route protection (redirect-if-no-session at the layout level, then
   per-page role checks) — cheap to add once the cookie/proxy plumbing above exists.
4. Only then add custom domains: the rewrite-based host→tenant resolution, the single stamped
   header, and the `storeHref`-style link helper from day one rather than retrofitted later.
5. Domain verification as a pluggable provider interface, DNS-only fallback first, real
   provider API swapped in for production when you have one.

## Quick "don't do this" list

- Don't lock CORS to a single static origin with `credentials: true` if you're also serving
  custom domains — it silently breaks every non-platform domain's direct API calls. Decide
  up front whether *anything* needs cross-origin credentialed cookies; if the BFF-proxy pattern
  above is in place, the answer is no, and CORS can just be permissive-origin/no-credentials.
- Don't let any component re-derive "is this a custom domain / which tenant is this" from the
  raw host independently of your routing layer's own determination — stamp it once, trust it
  everywhere downstream.
- Don't trust a client-supplied tenant ID on any guarded, mutating route, even as a convenience
  default — always override it from the verified session.
- Don't reuse Firebase's default IndexedDB persistence without testing multi-tab behavior, or
  swallow the real provider error code on sign-in failure.
