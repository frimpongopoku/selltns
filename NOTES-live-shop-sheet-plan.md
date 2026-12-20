# Live Shop Sheet — Implementation Plan

A quick, photo-first "sheet" a vendor builds before a TikTok live, puts live behind a stable
link, and sells from in two ways at once: shoppers ordering on the link themselves, and
whoever is behind the scenes keying in chat orders by item number. Both draw from the same
stock.

Mockups: https://claude.ai/artifact/CsLsFnPUEZWynT4DXXhfd1

## Scope (and what's deliberately out)

In:
1. **Build a sheet from photos only.** Pick from the gallery or upload. Every photo becomes a
   numbered item. Group similar photos into one item with colours. Set sizes, price, and
   stock per colour/size quickly.
2. **Take orders fast during the live.** Item number + colour/size + quantity + TikTok @name
   is all that's needed. Name, phone, address and payment are filled in later.
3. **A public link** shoppers use to order by themselves.
4. **One stock count** behind both paths, enforced on the server.
5. **Restock any item at any time**, including mid-live.

Out (asked for and rejected as too much, don't add back): mod invites/access setup,
printable tags, a notes inbox, chat message templates, waitlists, "on camera" markers,
TikTok integration, sending links to customers.

The person running orders is either the owner on their own account or an existing team
member. The existing `OWNER` / `MANAGER` / `STAFF` roles already cover this, so no new access
model is needed.

---

## Key decisions

### 1. Its own models, not Products + Collections

Tempting to model a sheet as a new `CollectionType` and items as `Product`s, but three things
in the current code make that the wrong v1:

- **`Product` has no variants.** One `stock: Int`, no sizes or colours. Adding variants to
  `Product` would ripple through the storefront, cart, checkout, affiliates
  (`AffiliateProductListing`, mirror orders), flyers and feeds.
- **Orders don't touch stock today.** `OrdersService.create` validates price and `isActive`
  but never decrements `stock` (grep confirms `stock` is only read and written by product
  CRUD). Live selling depends entirely on correct, contended stock, so it needs its own
  accounting, not a retrofit of the main flow.
- **Live items are throwaway-ish.** Photos dumped in minutes, often never named properly.
  Putting them into the product catalogue, sitemap, feed.xml and affiliate listings would
  pollute all of those.

So: new `LiveSheet*` tables, fully contained. Photos still come from `MediaAsset` (same
gallery, same R2 and thumbnail pipeline). Payment display reuses `PaymentMethod`.
"Turn live items into real products" can come later (see Follow-ups).

### 2. Live orders live in their own table

Chat orders start as just `@name + lines`: no contact, no email, no address. `Order` requires
`customerName` / `customerContact` / `customerEmail`, has a status/email lifecycle built for
the normal checkout, and its `items[].productId` is assumed to be a `Product` id elsewhere
(e.g. `modifyItems`, order detail). Forcing chat orders into it means fake placeholder
values and special cases everywhere.

v1 therefore uses `LiveOrder` + `LiveOrderLine`, shown on the sheet's own Orders tab.
**Open question below** on whether these should also show in the main Orders inbox later.

### 3. Stock = `stock` (total available) and `sold` (claimed by orders)

Each variant stores both. `left = stock - sold`. This makes every operation a single
atomic, conditional update, with no read-modify-write races between the person taking
orders and shoppers on the link:

```sql
-- claim n units (order line added). 0 rows updated => not enough left
UPDATE live_sheet_variants SET sold = sold + $n
WHERE id = $id AND stock - sold >= $n;

-- release n units (line removed / order cancelled)
UPDATE live_sheet_variants SET sold = sold - $n WHERE id = $id AND sold >= $n;

-- restock / correct (d may be negative, never below what's already sold)
UPDATE live_sheet_variants SET stock = stock + $d
WHERE id = $id AND stock + $d >= sold;
```

A multi-line order claims every line inside one `prisma.$transaction`. If any claim updates
0 rows, throw and the whole order rolls back, then return which line ran out so the UI can
say "Only 1 left of #147 M". Add a DB check constraint `sold >= 0 AND sold <= stock` as a
backstop.

Link orders claim stock **when placed** (not when paid), the same as a chat order. The vendor
cancelling an unpaid order releases it. Auto-releasing after a timeout is an open question.

### 4. Item numbers are what everyone says out loud

- `number` is a per-sheet integer, `@@unique([sheetId, number])`.
- While the sheet is **DRAFT**, numbers re-flow when items are added, removed, grouped or
  split, so they stay 1..N.
- Once **LIVE**, numbers are frozen. A removed item retires its number, and new items get
  `max + 1`. The host may already have called a number out, so it must never point at a
  different item.

### 5. Colours come from photos, sizes are a list, variants are the grid

- Each item has 1..N **colours**, one per photo (grouping photos = adding colours), each with
  an optional label ("Rose").
- Each item has 0..N **sizes** (`String[]`, chosen from presets: S M L XL XXL, 38–43).
- **Variants** are colour × size (or colour × "one size" when there are no sizes). Each
  variant has its own `stock` / `sold`.
- Changing sizes or colours while live: removing a variant that has `sold > 0` is blocked.
  Adding is always fine.

### 6. Live updates: polling, not sockets

There's no realtime infrastructure in the repo (the web app's `event-channel.ts` is
same-page pub/sub only). Polling is enough at live-selling scale and cheap to build:

- Admin views poll `GET /live-sheets/:id/changes?since=<cursor>` every **3s** while the tab is
  visible. It returns changed variants (stock/sold) and changed orders since the cursor.
  Cursor = max `updatedAt`.
- The public sheet polls stock every **10s**. Checkout is the real guard anyway (server-side
  claim).
- Pause polling on `document.hidden`. SSE can be a later upgrade behind the same endpoint
  shape.

### 7. A stable link that never needs changing in the bio

`/{shop}/live` always resolves to the tenant's **currently live** sheet. A specific sheet is
also reachable at `/{shop}/live/{sheetSlug}`. If nothing is live, it shows a friendly "No
live right now" page with a link to the shop. Only one sheet per tenant can be LIVE at a
time, enforced in the service.

---

## Data model (Prisma)

```prisma
enum LiveSheetStatus {
  DRAFT
  LIVE
  ENDED
}

enum LiveOrderSource {
  CHAT // keyed in by the vendor/team during the live
  LINK // placed by the shopper on the public sheet
}

model LiveSheet {
  id        String          @id @default(cuid())
  tenantId  String          @map("tenant_id")
  title     String
  slug      String
  status    LiveSheetStatus @default(DRAFT)
  wentLiveAt DateTime?      @map("went_live_at")
  endedAt   DateTime?       @map("ended_at")
  nextOrderNo Int           @default(1) @map("next_order_no")
  createdAt DateTime        @default(now()) @map("created_at")
  updatedAt DateTime        @updatedAt @map("updated_at")

  tenant Tenant          @relation(fields: [tenantId], references: [id])
  items  LiveSheetItem[]
  orders LiveOrder[]

  @@unique([tenantId, slug])
  @@index([tenantId, status])
  @@map("live_sheets")
}

model LiveSheetItem {
  id        String    @id @default(cuid())
  sheetId   String    @map("sheet_id")
  number    Int
  name      String    @default("")
  price     Int?      // null = not priced yet; hidden on the public link until set
  sizes     String[]  @default([])
  removedAt DateTime? @map("removed_at") // soft-delete once live, so the number stays retired
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")

  sheet    LiveSheet          @relation(fields: [sheetId], references: [id], onDelete: Cascade)
  colours  LiveSheetColour[]
  variants LiveSheetVariant[]

  @@unique([sheetId, number])
  @@map("live_sheet_items")
}

model LiveSheetColour {
  id       String @id @default(cuid())
  itemId   String @map("item_id")
  mediaId  String? @map("media_id") // MediaAsset it came from, if picked from the gallery
  imageUrl String @map("image_url")
  thumbUrl String @map("thumb_url")
  label    String @default("")
  position Int    @default(0)

  item     LiveSheetItem      @relation(fields: [itemId], references: [id], onDelete: Cascade)
  variants LiveSheetVariant[]

  @@map("live_sheet_colours")
}

model LiveSheetVariant {
  id        String   @id @default(cuid())
  itemId    String   @map("item_id")
  colourId  String   @map("colour_id")
  size      String   @default("") // "" = one size
  stock     Int      @default(1)
  sold      Int      @default(0)
  updatedAt DateTime @updatedAt @map("updated_at")

  item   LiveSheetItem   @relation(fields: [itemId], references: [id], onDelete: Cascade)
  colour LiveSheetColour @relation(fields: [colourId], references: [id], onDelete: Cascade)
  lines  LiveOrderLine[]

  @@unique([colourId, size])
  @@index([itemId])
  @@map("live_sheet_variants")
  // + raw SQL check in the migration: CHECK (sold >= 0 AND sold <= stock)
}

model LiveOrder {
  id               String          @id @default(cuid())
  sheetId          String          @map("sheet_id")
  tenantId         String          @map("tenant_id")
  number           Int             // per-sheet, from LiveSheet.nextOrderNo
  source           LiveOrderSource
  handle           String          @default("") // TikTok @name, normalised lowercase for matching
  customerName     String          @default("") @map("customer_name")
  phone            String          @default("")
  deliveryAddress  String          @default("") @map("delivery_address")
  paid             Boolean         @default(false)
  paidAt           DateTime?       @map("paid_at")
  cancelledAt      DateTime?       @map("cancelled_at")
  paymentReference String          @unique @map("payment_reference") // generatePaymentReference()
  createdAt        DateTime        @default(now()) @map("created_at")
  updatedAt        DateTime        @updatedAt @map("updated_at")

  sheet LiveSheet       @relation(fields: [sheetId], references: [id], onDelete: Cascade)
  lines LiveOrderLine[]

  @@unique([sheetId, number])
  @@index([sheetId, updatedAt])
  @@index([sheetId, handle])
  @@map("live_orders")
}

model LiveOrderLine {
  id           String @id @default(cuid())
  orderId      String @map("order_id")
  variantId    String @map("variant_id")
  quantity     Int
  priceAtOrder Int    @map("price_at_order")
  label        String // snapshot, e.g. "#147 Slip dress · Rose · M"

  order   LiveOrder        @relation(fields: [orderId], references: [id], onDelete: Cascade)
  variant LiveSheetVariant @relation(fields: [variantId], references: [id])

  @@map("live_order_lines")
}
```

Derived, not stored: order **total** (sum of lines), and order **state** for the UI:
`Needs details` (no address) → `Not paid` → `Sorted` (address + paid). `Cancelled` hides it
and releases stock.

---

## API (`apps/api/src/live-sheets/`)

New `LiveSheetsModule` with `LiveSheetsService`, `LiveStockService` (the atomic claim,
release and restock operations, the only code that touches `sold` / `stock`), and two
controllers. Everything goes through the existing `JwtAuthGuard` / `RolesGuard` /
`@Roles()`, and the public routes use `@Throttle` like `POST /orders`.

### Admin — `@Controller('live-sheets')`

| Method & path | Roles | What it does |
|---|---|---|
| `GET /live-sheets` | O/M/S | List the tenant's sheets |
| `POST /live-sheets` | O/M | Create a draft (`title`) |
| `GET /live-sheets/:id` | O/M/S | Full sheet: items, colours, variants with `left`, orders |
| `PATCH /live-sheets/:id` | O/M | Rename |
| `POST /live-sheets/:id/go-live` | O/M | DRAFT/ENDED → LIVE (fails if another sheet is LIVE) |
| `POST /live-sheets/:id/end` | O/M | LIVE → ENDED |
| `POST /live-sheets/:id/items` | O/M | Add photos: `{ photos: [{mediaId} \| {imageUrl, thumbUrl}], asOneItem: boolean }`. One item each, or one item with N colours |
| `PATCH /live-sheets/:id/items/:itemId` | O/M | Name, price, sizes, colour labels. Re-syncs variants (blocks removing a variant with `sold > 0`) |
| `POST /live-sheets/:id/items/group` | O/M | `{ itemIds }`: merge into the first; colours concatenated |
| `POST /live-sheets/:id/items/:itemId/split` | O/M | One item per colour (draft only, or no sales yet) |
| `DELETE /live-sheets/:id/items/:itemId` | O/M | Hard delete in draft; soft (`removedAt`) once live; blocked if sold |
| `PATCH /live-sheets/:id/variants/:variantId/stock` | O/M/S | `{ delta }` restock/correct, via `LiveStockService` |
| `POST /live-sheets/:id/orders/quick-add` | O/M/S | `{ number, colourId?, size?, quantity, handle }`. Claims stock, then appends to this handle's open CHAT order or creates one. Returns `{ order, lineId }` so the client can undo |
| `DELETE /live-sheets/:id/orders/:orderId/lines/:lineId` | O/M/S | Remove a line, release stock (also used by Undo). Deletes the order if it was the last line |
| `PATCH /live-sheets/:id/orders/:orderId` | O/M/S | Sort out: `customerName`, `phone`, `deliveryAddress`, `paid` |
| `POST /live-sheets/:id/orders/:orderId/cancel` | O/M/S | Release all lines' stock, set `cancelledAt` |
| `GET /live-sheets/:id/changes?since=` | O/M/S | Polling: variants + orders updated after cursor, plus new cursor |

STAFF can take orders, restock and sort out orders, but not build or edit the sheet.
This mirrors how `media` and `collections` are OWNER/MANAGER while `orders` include STAFF.
That covers "someone else is running orders" with no new access work.

"Open CHAT order for this handle" = same sheet, `source = CHAT`, same normalised handle, not
cancelled, and not yet sorted (no address *or* not paid). A sorted order is closed, so the
next add starts a fresh order.

### Public — `@Controller('public/live')`

| Method & path | What it does |
|---|---|
| `GET /public/live/:tenantSlug` | Currently LIVE sheet (or 404 → "no live right now") |
| `GET /public/live/:tenantSlug/:sheetSlug` | A specific sheet, LIVE only. Priced, non-removed items with `left` per variant; no internal fields |
| `GET /public/live/:tenantSlug/:sheetSlug/stock` | Lightweight `{ variantId: left }` map for the 10s poll |
| `POST /public/live/:tenantSlug/:sheetSlug/orders` | `@Throttle`'d checkout: `{ lines: [{variantId, quantity}], customerName, phone, deliveryAddress, handle? }`. Prices resolved server-side, stock claimed atomically, returns `{ number, paymentReference, total }` |

Rules copied from `OrdersService.create`: never trust client prices, and reject unpriced or
removed items. Also reject when the tenant is suspended. The storefront already shows
`suspended-store-notice`, but `OrdersService.create` doesn't check this on the API, so add
the check here rather than copy the gap.

---

## Web (`apps/web`)

### Admin: `/admin/live` and `/admin/live/[id]`

- Add **"Live sheets"** to `components/admin/nav-items.tsx` (roles: OWNER, MANAGER, STAFF).
- `/admin/live`: list of sheets with status pills and a "New live sheet" button.
- `/admin/live/[id]`: three tabs on phone (**Sheet · Take order · Orders**). At ≥1024px it
  becomes one screen with three columns (**Take order | Orders | Stock**), like the laptop
  mockup. Same components, different layout.

**Sheet tab** (`components/admin/live/`):
- `live-sheet-grid.tsx`: 3-up thumbnails with number badge, stock badge (`×N` in draft,
  `N left` / `Sold out` when live), "Tap to name" / "Add price" prompts, and a find-by-number
  box.
- Adding photos: reuse `GalleryPickerDialog` / `SelectionFooter` from
  `components/admin/gallery-picker.tsx`, plus the existing upload path (`lib/upload.ts`,
  `media-dropzone.tsx`). Add a "Same item, different colours" checkbox mapped to
  `asOneItem`. `product-bulk-create-dialog.tsx` already does photo → draft rows and is the
  closest pattern to copy.
- Select mode → **Group** / **Remove**.
- `live-item-editor.tsx` (sheet/drawer): name, price, colour labels, size preset chips, and
  a stock row per variant with − / + (− never below sold). The same editor is the
  **restock** path mid-live.
- Go live → share dialog with the stable link `/{shop}/live` and a copy button, warning about
  unpriced items.

**Take order tab**:
- Phone: `live-number-pad.tsx` with a big number display and item preview, then colour chips,
  size chips (each showing `left`), quantity, @name field with recent-handle chips, and **Add**.
- Desktop: one text box that parses `147 rose M x2 @abena` (number first; words matched
  against that item's colour labels and sizes; `x2`; `@handle`) and adds on Enter, with the
  same chips as a fallback.
- Toast with **Undo** after every add (calls the line-delete endpoint).
- Sold-out variants are disabled. A 409 from the server ("only 1 left") shows inline and
  refreshes stock.

**Orders tab**:
- Filter: All · To sort out · Sorted. Counts in the tab badge.
- Card: @name, CHAT/LINK badge, line chips, total, state pill.
- Tap → sort-out sheet: name, phone, address, Paid toggle, remove line (×), cancel order.

Data: a `useLiveSheet(id)` hook holding the sheet in state, applying `/changes` every 3s,
and optimistically applying local mutations. Follow the fetch conventions in `lib/api.ts`
and the BFF proxy (`app/api/admin/[...path]`). No new auth plumbing.

### Storefront: `/[slug]/live` and `/[slug]/live/[sheetSlug]`

- Reuse the storefront shell and theme (`site-header`, theme tokens) so it looks like the
  shop.
- Grid of priced items with number badges, "N left" / "Sold out", and a search box ("type
  the number you heard").
- **+** adds directly; items with colours/sizes open an option sheet first.
- **Its own cart**, scoped to the sheet (separate localStorage key from `cart-provider.tsx`,
  since live items aren't products and mixing them with the normal cart would break
  `cart-validation.ts`).
- Checkout: name, phone/WhatsApp, delivery address, optional TikTok name, with email
  optional. Model the form on `app/[slug]/checkout/checkout-form.tsx`.
- After placing: order number, payment reference, and the tenant's enabled payment methods
  via `PaymentMethodCard` + `PaymentSafetyNotice` (same as `/[slug]/pay`).
- Ended / nothing live → friendly empty state linking to the shop.

---

## Build order

Each phase is shippable behind a flag (add `LIVE_SHEETS_ENABLED` to `lib/feature-flags.ts`
and hide the nav item until it's on).

1. **Schema + stock core.** Migration (with the check constraint), `LiveStockService`, and
   specs for claim, release and restock, including two concurrent claims for the last unit,
   where exactly one must win. This is the part that must be right. Everything else is UI.
2. **Sheet building.** Admin endpoints for sheets/items/group/split/variants and the Sheet tab
   UI (grid, gallery picker, editor, draft renumbering).
3. **Taking orders.** quick-add, undo, the phone number pad, and the Orders tab with sort-out.
   `/changes` polling.
4. **Public link.** Public endpoints, `/[slug]/live` pages, sheet cart, checkout, payment
   screen. Go-live / end flows with the "only one live" rule.
5. **Laptop layout + polish.** Three-column desktop view, the one-line parser, keyboard
   flow (Enter adds, focus returns to the number box), PostHog events (sheet created, went
   live, order added by source).

Rough size: phase 1 is ~1–2 days; phases 2–4 are ~2–3 days each; phase 5 is ~1–2 days.

## Testing

- **API unit specs** (`*.spec.ts`, Jest, as configured in `apps/api/package.json`):
  - `LiveStockService`: claim succeeds/fails at the boundary; multi-line rollback; release
    never goes negative; restock can't go below sold; concurrent last-unit claims.
  - Quick-add merging by handle; a sorted order isn't reused; numbers frozen once live.
  - Public checkout ignores client prices and rejects unpriced/removed/sold-out items.
- **e2e** (`apps/api/test`): build sheet → go live → quick-add + link order on the same
  variant → stock is consistent → cancel releases.
- **Manual**: two browsers (admin taking orders on a phone width, shopper on the link)
  racing for the last unit.

## Open questions

1. **Main Orders inbox.** Should live orders also show up in `/admin/orders` (and its
   emails/PDFs), or stay on the sheet's Orders tab? v1 plan: keep them on the sheet. Merging
   later means either mirroring into `Order` once sorted, or teaching `Order` about variants.
2. **Unpaid link orders.** Should they auto-release stock after a time window (e.g. 30 min
   unpaid), or only when the vendor cancels? v1 plan: only manual cancel.
3. **Customer email on the link.** Optional (fewer fields mid-live) or required (so they get a
   confirmation)? v1 plan: optional; send a confirmation only when given.
4. **Plan limits.** Billing isn't enforced yet (`BILLING_ENABLED = false`). Free for everyone
   for now?

## Follow-ups (not v1)

- "Save these as products": convert a sheet's items into real `Product`s after the live.
- Packing list / export of sorted orders (CSV or PDF, like `generate-order-pdf.ts`).
- SSE instead of polling if live volume grows.
- Custom sizes beyond the presets.
