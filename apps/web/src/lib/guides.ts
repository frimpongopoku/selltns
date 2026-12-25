import type { Role } from "@/lib/types";

// The "how to use Selltns" guide library — rendered at /help/guides and
// linked from each admin page (see components/guides/guide-link.tsx).
// Each guide pairs with an animated illustration in
// components/guides/scenes.tsx, keyed by slug: the scene takes the index of
// the step being read and shows that moment. Keep step order and scene
// states in sync when editing either.
//
// Keeping docs current: every guide lists the code it describes in
// `covers`. Change that code and the pre-commit check (scripts/check-docs.mjs)
// asks you to update the guide, its FAQs (lib/faqs.ts) and, where there is
// one, its video (videos/) in the same commit.

export type GuideCategory =
  | "Start here"
  | "Products"
  | "Selling"
  | "Your storefront"
  | "Team & account"
  | "Ordering"
  | "Paying";

/** Who a guide is for: people running a shop, or people buying from one. */
export type GuideAudience = "owner" | "customer";

export const GUIDE_AUDIENCES: { id: GuideAudience; label: string; categories: GuideCategory[] }[] = [
  { id: "owner", label: "For shop owners", categories: ["Start here", "Products", "Selling", "Your storefront", "Team & account"] },
  { id: "customer", label: "For customers", categories: ["Ordering", "Paying"] },
];

export const GUIDE_CATEGORIES: GuideCategory[] = GUIDE_AUDIENCES.flatMap((a) => a.categories);

export interface GuideStep {
  title: string;
  body: string;
  /** Short, scannable how-to points under the body. */
  points?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  category: GuideCategory;
  minutes: number;
  /** Who can do this in the admin. Omitted = everyone on the team. */
  roles?: Role[];
  /** Where in the admin this happens. */
  adminHref?: string;
  adminLabel?: string;
  steps: GuideStep[];
  tips?: string[];
  /** Omitted = a guide for shop owners. */
  audience?: GuideAudience;
  /**
   * Repo-relative files or folders this guide describes. When any of them
   * changes, scripts/check-docs.mjs asks for this guide (and its FAQs and
   * video) to be reviewed in the same commit.
   */
  covers: string[];
  /** A rendered explainer video in /public/guides, when one exists. */
  video?: { src: string; poster: string };
}

const OWNER_MANAGER: Role[] = ["OWNER", "MANAGER"];

export const GUIDES: Guide[] = [
  {
    slug: "create-store",
    title: "Create your shop",
    summary: "Sign up with Google, pick a name and your shop link, and you're in.",
    category: "Start here",
    minutes: 2,
    roles: ["OWNER"],
    covers: ["apps/web/src/app/register/page.tsx", "apps/web/src/app/admin/login/"],
    steps: [
      {
        title: "Start at Create your store",
        body: "Go to selltns.com and tap Create your store. Type your shop's name the way customers should see it.",
      },
      {
        title: "Pick your shop link",
        body: "Your link is selltns.com/your-shop. Use lowercase letters, numbers and hyphens. We tell you straight away if a link is taken.",
        points: ["You can connect your own domain later on a paid plan. Your selltns.com link keeps working."],
      },
      {
        title: "Continue with Google",
        body: "Sign in with your Google account. That account owns the shop, and it's how you sign in from then on.",
      },
      {
        title: "Follow the checklist",
        body: "You land on your dashboard with a short tour and a Get your shop ready checklist. Work through it and you're ready for orders.",
      },
    ],
    tips: ["Signing in again later? Use Sign in to your store with the same Google account."],
  },
  {
    slug: "getting-started",
    title: "Set up your shop",
    summary: "The five things to do before your first customer arrives.",
    category: "Start here",
    covers: [
      "apps/web/src/app/admin/(dashboard)/page.tsx",
      "apps/web/src/components/admin/getting-started.tsx",
      "apps/web/src/components/admin/store-profile-settings.tsx",
      "apps/web/src/components/storefront/social-icons.tsx",
      "apps/web/src/components/admin/tour/product-tour.tsx",
    ],
    minutes: 5,
    roles: ["OWNER"],
    adminHref: "/admin",
    adminLabel: "Open your dashboard",
    video: { src: "/guides/getting-started.mp4", poster: "/guides/getting-started.jpg" },
    steps: [
      {
        title: "Add your logo and contact number",
        body: "Customers see your contact details at checkout, on their order tracking page and on your payment page. A logo makes your shop recognisable straight away.",
        points: [
          "Go to Settings → Store profile.",
          "Upload your logo and add a phone or WhatsApp number.",
          "Under Social media, paste your Instagram, TikTok, Facebook or X link. They show as icons at the bottom of your shop.",
          "Add a short note about who runs the shop, if you like.",
        ],
      },
      {
        title: "Choose how your shop looks",
        body: "Pick a starter template and a colour palette. You can switch any time and your products and photos stay exactly where they are.",
        points: ["Go to Settings → Storefront theme.", "Tap a template, then a palette, and save."],
      },
      {
        title: "Add a way to get paid",
        body: "Customers pay you directly with Mobile Money or a bank transfer. Add at least one option so they know where to send money once you confirm their order.",
        points: ["Go to Payment methods.", "Add MoMo or Bank details.", "Mark the one you prefer so it shows first."],
      },
      {
        title: "Add your products",
        body: "Add one product at a time, several at once, or let your team send photos through Photo Drop. New products are always in stock until you turn stock tracking on.",
        points: ["Go to Products → New product.", "Add photos, a name and a price, then save."],
      },
      {
        title: "Share your shop link",
        body: "Your shop is live at its own link. Put it in your WhatsApp status, Instagram bio and TikTok profile. The QR code page has a printable version for your packaging.",
        points: [
          "Tap Visit storefront in the sidebar (on a phone, at the top of More) to see it as a customer would.",
          "Copy the link and share it. On a phone, Share shop link on Home opens your phone's share options.",
        ],
      },
    ],
    tips: [
      "Get verified (Settings → Get verified) to show a Verified badge. Customers pay with more confidence when they see it.",
      "The Getting started checklist on your dashboard tracks these steps for you.",
    ],
  },
  {
    slug: "phone-admin",
    title: "Run your shop from your phone",
    summary: "The tabs, the + button and where everything lives on a small screen.",
    category: "Start here",
    covers: [
      "apps/web/src/components/admin/mobile-tab-bar.tsx",
      "apps/web/src/components/admin/mobile-home.tsx",
      "apps/web/src/components/admin/mobile-order-card.tsx",
      "apps/web/src/components/admin/products-section-tabs.tsx",
      "apps/web/src/components/admin/nav-items.tsx",
      "apps/web/src/components/admin/admin-shell.tsx",
      "apps/web/src/app/admin/(dashboard)/more/page.tsx",
    ],
    minutes: 2,
    adminHref: "/admin",
    adminLabel: "Open your dashboard",
    steps: [
      {
        title: "Use the tabs at the bottom",
        body: "On a phone, the admin has four tabs: Home, Orders, Products and More. The red number on Orders is how many order requests are waiting for you.",
        points: [
          "Home shows what needs you now and your shortcuts.",
          "Products also holds your Gallery and Photo Drop, at the top of the page.",
        ],
      },
      {
        title: "Confirm orders from the list",
        body: "Pending orders show WhatsApp and Confirm right on the card, so you can reply or confirm without opening the order.",
        points: [
          "Tap an order to see everything, with WhatsApp, Call and Copy link at the top.",
          "Confirm order and the other actions stay pinned at the bottom of the screen.",
        ],
      },
      {
        title: "Add anything with +",
        body: "The round + in the middle of the tabs asks What are you adding? Pick Record a sale, Add a product, Upload photos, New collection or Photo Drop.",
      },
      {
        title: "Everything else is under More",
        body: "Payment methods, collections, pre-orders, your store profile and theme, team, and every other setting are grouped on the More tab, with Visit storefront at the top.",
        points: ["Guides, the tour, Help & support and Report a problem are at the bottom of More, next to Log out."],
      },
    ],
    tips: [
      "On a computer you get the sidebar instead. Everything is in the same place it always was.",
      "Some items only show for owners and managers, just like the sidebar.",
    ],
  },
  {
    slug: "add-products",
    title: "Add and edit products",
    summary: "Photos, prices, sizes, colours and stock, one at a time or several at once.",
    category: "Products",
    covers: [
      "apps/web/src/components/admin/product-form.tsx",
      "apps/web/src/components/admin/product-bulk-create-dialog.tsx",
      "apps/web/src/components/admin/bulk-edit-products-dialog.tsx",
      "apps/web/src/components/admin/product-spreadsheet-dialog.tsx",
      "apps/web/src/lib/products-csv.ts",
      "apps/web/src/components/admin/gallery-picker.tsx",
      "apps/web/src/components/admin/focus-picker.tsx",
      "apps/api/src/products/products.service.ts",
    ],
    minutes: 4,
    adminHref: "/admin/products",
    adminLabel: "Open Products",
    video: { src: "/guides/add-products.mp4", poster: "/guides/add-products.jpg" },
    steps: [
      {
        title: "Start a new product",
        body: "From Products, tap New product. Add photos, a name and a price. That's all a product needs to go live.",
        points: ["Prices can include pesewas, like 4.99.", "Add a sale price to show the old price crossed out."],
      },
      {
        title: "Pick photos and set their focus",
        body: "Photos come from your Gallery, so anything you've uploaded before is ready to reuse. Set a focus point on a photo so the important part stays in view on product cards.",
        points: ["The first photo is the cover.", "Photos are never cropped on the product page itself."],
      },
      {
        title: "Sizes and colours (optional)",
        body: "Turn on sizes or colours only if customers need to choose one. Customers pick from your list when they add the product to their cart.",
      },
      {
        title: "Stock: always in stock, or counted",
        body: "New products are always in stock. If you want Selltns to count stock for you, turn off Always in stock and enter how many you have.",
        points: [
          "Stock comes off when you confirm an order, not when the customer requests it.",
          "Cancelling a confirmed order puts the stock back.",
          "A counted product at 0 shows as sold out.",
        ],
      },
      {
        title: "Add several at once",
        body: "Tap Add several to pick a batch of photos and turn each one into a product in a single sheet. Fill in names and prices row by row, then create them all together.",
        points: [
          "Select products in the list, then tap Edit to change names, descriptions, tags, prices or stock for many at once. Find and replace fixes a typo in every name.",
          "Spreadsheet downloads every product as a CSV for Excel or Google Sheets. Edit it, upload it, and check the list of changes before saving.",
          "Tags become filter buttons on your shop once you have 8 or more products, most-used first. Use a few clear ones, like wedding or new arrivals.",
        ],
      },
    ],
    tips: ["Switch a product off to hide it from your shop without deleting it."],
  },
  {
    slug: "photo-drop",
    title: "Photo Drop: let your team send photos",
    summary: "One link your team uses to drop product photos and details. Nothing goes live until you review it.",
    category: "Products",
    covers: [
      "apps/web/src/components/admin/photo-drop-manager.tsx",
      "apps/web/src/components/photo-drop/photo-drop-app.tsx",
      "apps/api/src/photo-drop/",
    ],
    minutes: 4,
    roles: OWNER_MANAGER,
    adminHref: "/admin/gallery/photo-drop",
    adminLabel: "Open Photo Drop",
    video: { src: "/guides/photo-drop.mp4", poster: "/guides/photo-drop.jpg" },
    steps: [
      {
        title: "Share the team link",
        body: "Go to Gallery → Photo drop and copy the team link. Paste it in your team chat. Anyone with the link can add photos, with no login.",
        points: ["They can add photos, but they can't touch your shop."],
      },
      {
        title: "Your team adds photos and details",
        body: "On their phone, your team takes or chooses photos, groups the ones that belong to the same item, and adds a price, sizes and colours.",
        points: [
          "They can mark an item Unavailable if it's sold out.",
          "A grouped item can be separated again if it was grouped by mistake.",
        ],
      },
      {
        title: "Review what came in",
        body: "Everything your team drops lands in Photo drop first, not in your gallery or shop. Filter, fix details, separate photos, or remove anything you don't want.",
      },
      {
        title: "Create products or add to your gallery",
        body: "Select the items you want and tap Create products. They open in the Add several sheet with everything your team filled in. Or tap Add to gallery only to keep the photos for later.",
        points: ["New products from the drop are always in stock unless you change it."],
      },
      {
        title: "Switch the link off when you're done",
        body: "Turn the team link off when you're not using it, and back on any time. Make a new link if the old one went somewhere it shouldn't.",
      },
    ],
    tips: ["You can also send gallery photos to the drop so your team can fill in their details."],
  },
  {
    slug: "team-sheet",
    title: "Team sheet: suggest product changes",
    summary: "Your team updates prices, stock and details from a link. You review and publish.",
    category: "Products",
    covers: [
      "apps/web/src/components/admin/product-sheet-manager.tsx",
      "apps/web/src/components/product-sheet/",
      "apps/api/src/product-sheet/",
    ],
    minutes: 3,
    roles: OWNER_MANAGER,
    adminHref: "/admin/products/sheet",
    adminLabel: "Open Team sheet",
    steps: [
      {
        title: "Turn on the team link",
        body: "From Products, tap Team sheet, then Turn on team link. Choose which products appear on the sheet, or show all of them.",
      },
      {
        title: "Your team suggests changes",
        body: "On the link, your team edits names, prices, stock and photos, or adds new products. Their changes wait for you as suggestions.",
      },
      {
        title: "Review and publish",
        body: "The Team sheet page shows each change next to what's live now. Publish the ones you're happy with and discard the rest. Nothing reaches your shop until you publish it.",
      },
    ],
  },
  {
    slug: "collections",
    title: "Group products into collections",
    summary: "Themed sets like New arrivals or Eid edit, each with its own page.",
    category: "Products",
    covers: [
      "apps/web/src/components/admin/collection-form.tsx",
      "apps/web/src/components/admin/collections-explorer.tsx",
      "apps/web/src/components/admin/collection-home-order-dialog.tsx",
      "apps/web/src/components/admin/collection-items-order-list.tsx",
    ],
    video: { src: "/guides/collections.mp4", poster: "/guides/collections.jpg" },
    minutes: 3,
    roles: OWNER_MANAGER,
    adminHref: "/admin/collections",
    adminLabel: "Open Collections",
    steps: [
      {
        title: "Create a collection",
        body: "Go to Collections → New collection. Give it a name, a cover photo and a short description.",
      },
      {
        title: "Add products and set their order",
        body: "Tap Add products to pick from your catalog. Use the arrows to set the order customers see. You can include products you resell for other shops too.",
        points: [
          "The count on each collection is its live products, the same number your shop shows, including ones you resell. Hidden products are counted separately.",
        ],
      },
      {
        title: "Turn it on and share it",
        body: "Switch the collection on to show it on your storefront. Every collection has its own link and flyer to share.",
      },
    ],
    tips: [
      "Collections → Arrange sets the order collections appear in on your home page. Put your own ahead of ones you resell.","Make it a Pre-order collection to take deposits on made-to-order items. See the Pre-orders guide."],
  },
  {
    slug: "orders",
    title: "How orders work",
    summary: "From a customer's request to a completed sale, and what each status means.",
    category: "Selling",
    covers: [
      "apps/web/src/components/admin/order-actions.tsx",
      "apps/web/src/components/admin/order-detail-content.tsx",
      "apps/web/src/components/admin/orders-table.tsx",
      "apps/api/src/orders/orders.service.ts",
    ],
    minutes: 4,
    adminHref: "/admin/orders",
    adminLabel: "Open Orders",
    video: { src: "/guides/orders.mp4", poster: "/guides/orders.jpg" },
    steps: [
      {
        title: "A customer sends an order request",
        body: "Customers add products to their cart and send a request with their name, phone number and delivery address. It arrives in Orders as Pending.",
        points: [
          "The customer gets a tracking link straight away. It tells them not to pay yet.",
          "They can also send you the order on WhatsApp.",
        ],
      },
      {
        title: "Check it and adjust if needed",
        body: "Open the order to see the items, photos and the customer's details. If something's out or the quantity needs to change, tap Modify order quantities.",
      },
      {
        title: "Confirm the order",
        body: "Confirming tells the customer you can fulfil it. Their tracking link unlocks your payment page and they get an email.",
        points: [
          "If the product counts stock, the stock comes off now.",
          "On a phone, pending orders have a Confirm button right on the card in Orders.",
        ],
      },
      {
        title: "The customer pays you directly",
        body: "They see your Mobile Money and bank options and pay you directly. Selltns doesn't hold the money. Check that the payment has arrived before you send anything.",
      },
      {
        title: "Complete it, or cancel",
        body: "Once you've been paid and the order is on its way, mark it Completed. It counts toward your revenue. If it can't go ahead, cancel it and any counted stock goes back.",
      },
    ],
    tips: [
      "Pending: waiting for you. Confirmed: waiting for payment. Modified: you changed it and confirmed. Completed: paid and fulfilled. Cancelled: not going ahead.",
      "Customers can cancel from their tracking link while the order is Pending or Confirmed, using the reference in their email. You'll see it as Cancelled.",
    ],
  },
  {
    slug: "record-order",
    title: "Record a sale made elsewhere",
    summary: "In-person, phone or DM sales, counted with the rest.",
    category: "Selling",
    covers: [
      "apps/web/src/components/admin/manual-order-form.tsx",
    ],
    video: { src: "/guides/record-order.mp4", poster: "/guides/record-order.jpg" },
    minutes: 2,
    adminHref: "/admin/orders/new",
    adminLabel: "Record an order",
    steps: [
      {
        title: "Open Record an order",
        body: "From Orders, tap Record an order. On a phone you can also tap + and choose Record a sale. Use it for anything sold outside your storefront.",
      },
      {
        title: "Pick the products and the customer",
        body: "Search your products, set quantities, and add the customer's name and number.",
      },
      {
        title: "Save it",
        body: "It counts toward your sales and stock just like a storefront order.",
      },
    ],
  },
  {
    slug: "payments",
    title: "Set up payment methods",
    summary: "Tell customers how to pay you: Mobile Money, bank, or both.",
    category: "Selling",
    covers: [
      "apps/web/src/components/admin/payment-methods-manager.tsx",
      "apps/web/src/components/admin/payment-method-dialog.tsx",
      "apps/web/src/components/admin/payment-page-link-card.tsx",
    ],
    video: { src: "/guides/payments.mp4", poster: "/guides/payments.jpg" },
    minutes: 2,
    roles: OWNER_MANAGER,
    adminHref: "/admin/payments",
    adminLabel: "Open Payment methods",
    steps: [
      {
        title: "Add a method",
        body: "Go to Payment methods → Add method. Choose MoMo or Bank, then enter the number and the name on the account.",
        points: ["The friendly name is what customers see, like MTN MoMo or GCB."],
      },
      {
        title: "Mark one as preferred",
        body: "Your preferred method is highlighted and shown first to customers.",
      },
      {
        title: "Customers see it after you confirm",
        body: "Your payment page unlocks on a customer's tracking link once you confirm their order. You can also share the payment page link directly.",
      },
    ],
    tips: ["Make sure the account name matches your shop or your own name. Customers check it before they pay."],
  },
  {
    slug: "preorders",
    title: "Take pre-orders with deposits",
    summary: "Sell made-to-order or incoming stock, take a deposit now and the balance later.",
    category: "Selling",
    covers: [
      "apps/web/src/components/admin/preorder-actions.tsx",
      "apps/web/src/app/admin/(dashboard)/preorders/page.tsx",
    ],
    video: { src: "/guides/preorders.mp4", poster: "/guides/preorders.jpg" },
    minutes: 3,
    roles: OWNER_MANAGER,
    adminHref: "/admin/preorders",
    adminLabel: "Open Pre-orders",
    steps: [
      {
        title: "Create a pre-order collection",
        body: "Make a new collection and switch on Pre-order collection. Choose whether customers pay a deposit (a percentage) now, or the full amount.",
      },
      {
        title: "Confirm and collect the deposit",
        body: "Pre-order requests come in like normal orders. Confirm one and the customer pays the deposit through your payment page.",
      },
      {
        title: "Post updates",
        body: "From Pre-orders, post an update like \"Fabric sourced\" or \"Shipped from supplier\". The customer is emailed straight away.",
      },
      {
        title: "Request the balance",
        body: "When it's ready, request the balance. Mark it paid once the money arrives.",
      },
    ],
  },
  {
    slug: "affiliates",
    title: "Affiliates and reselling",
    summary: "Let other shops resell your products, or resell theirs.",
    category: "Selling",
    covers: [
      "apps/web/src/components/admin/affiliate-manager.tsx",
      "apps/web/src/components/admin/affiliate-visibility-manager.tsx",
      "apps/web/src/components/admin/my-affiliate-listings-manager.tsx",
      "apps/api/src/affiliates/",
    ],
    minutes: 4,
    roles: ["OWNER", "MANAGER"],
    adminHref: "/admin/affiliates",
    adminLabel: "Open Affiliates",
    steps: [
      {
        title: "Invite a shop to resell",
        body: "Go to Settings → Affiliates → Invite affiliate. Set a price cap: the most they can charge above your price. Your price always stays the source of truth.",
      },
      {
        title: "Choose what they can resell",
        body: "Each product can be visible to all affiliates, hidden from all, or hidden from just some. New products are visible to all unless you say otherwise.",
      },
      {
        title: "Reselling for another shop",
        body: "When a shop makes you their affiliate, their products show in Products I resell. Set your price within the cap and choose what appears on your storefront.",
        points: ["Resold products can go in your collections too."],
      },
      {
        title: "Show or hide the relationship",
        body: "Turn on Show affiliate relationships publicly to list partner shops in your storefront footer, or keep it private.",
      },
    ],
  },
  {
    slug: "storefront",
    title: "Make your storefront yours",
    summary: "Theme, homepage wording and your story page.",
    category: "Your storefront",
    covers: [
      "apps/web/src/components/admin/theme-picker.tsx",
      "apps/web/src/components/admin/storefront-copy-editor.tsx",
      "apps/web/src/components/admin/story-editor.tsx",
      "apps/web/src/components/admin/policies-editor.tsx",
      "apps/web/src/lib/policies.ts",
      "apps/web/src/app/admin/(dashboard)/configure/page.tsx",
    ],
    minutes: 3,
    roles: OWNER_MANAGER,
    adminHref: "/admin/configure",
    adminLabel: "Open Configure pages",
    steps: [
      {
        title: "Pick a theme",
        body: "Settings → Storefront theme. Choose a template and palette. Switching never breaks your branding.",
      },
      {
        title: "Write your homepage wording",
        body: "Configure pages → Storefront copy. Set the tagline under your shop name and the line in your footer.",
        points: [
          "Configure pages → Policies: write your delivery & returns, privacy and terms. Each becomes a page linked at the bottom of your shop. Start from an example and make it yours.",
        ],
      },
      {
        title: "Tell your story",
        body: "Configure pages → Story page. Add blocks of text and photos about who you are and how you make things. Customers who know you buy with more confidence.",
      },
    ],
  },
  {
    slug: "share",
    title: "Share and promote your shop",
    summary: "Links, QR codes, product flyers and packaging labels.",
    category: "Your storefront",
    covers: [
      "apps/web/src/components/admin/qr-code-manager.tsx",
      "apps/web/src/components/admin/product-flyer-manager.tsx",
      "apps/web/src/components/admin/collection-flyer-manager.tsx",
      "apps/web/src/components/admin/fulfillment-label-manager.tsx",
      "apps/web/src/components/admin/search-sharing-fields.tsx",
      "apps/web/src/lib/share-text.ts",
    ],
    minutes: 3,
    adminHref: "/admin/settings/qr-code",
    adminLabel: "Open QR code",
    steps: [
      {
        title: "Your shop link",
        body: "Visit storefront in the sidebar (on a phone, at the top of More) shows your link. It always works, even if you connect your own domain later.",
        points: [
          "Choose the photo, title and description your link shows when shared: Settings → Store profile → Search & sharing.",
          "Each product has its own Search & sharing section at the bottom of its page. Without one, a shared product shows its photo, price and description.",
        ],
      },
      {
        title: "QR code",
        body: "Settings → QR code gives you a code branded with your logo. Download it for social posts or print it for your packaging.",
      },
      {
        title: "Product and collection flyers",
        body: "Open any product or collection and make a flyer: a ready-to-post image with the photo, price and a QR code. Copy link shares the page, and the photo shows when it unfurls in WhatsApp.",
      },
      {
        title: "Fulfillment labels",
        body: "Settings → Fulfillment labels gives you branded 4×6 labels. Print one, write the customer's name, phone and location, and stick it on the package.",
      },
    ],
  },
  {
    slug: "team",
    title: "Invite your team",
    summary: "Give people the access they need, and no more.",
    category: "Team & account",
    covers: [
      "apps/web/src/components/admin/team-manager.tsx",
      "apps/api/src/team/",
    ],
    video: { src: "/guides/team.mp4", poster: "/guides/team.jpg" },
    minutes: 2,
    roles: ["OWNER"],
    adminHref: "/admin/settings/team",
    adminLabel: "Open Team & roles",
    steps: [
      {
        title: "Invite by email",
        body: "Settings → Team & roles → Invite. Enter their email and pick a role. They accept by signing in with Google.",
      },
      {
        title: "Pick the right role",
        body: "Owner: everything, including team, billing and domain. Manager: products, orders, collections and payments. Staff: orders and product edits.",
        points: ["Photo Drop and the Team sheet don't need an account at all."],
      },
      {
        title: "Remove someone",
        body: "Remove a member from the same page. They lose access straight away.",
      },
    ],
  },
  {
    slug: "trust",
    title: "Get verified and use your own domain",
    summary: "A Verified badge and a web address that's yours.",
    category: "Team & account",
    covers: [
      "apps/web/src/components/admin/verification-form.tsx",
      "apps/web/src/components/admin/domain-settings.tsx",
      "apps/api/src/verification/",
      "apps/api/src/domains/",
    ],
    minutes: 3,
    roles: ["OWNER"],
    adminHref: "/admin/verification",
    adminLabel: "Get verified",
    steps: [
      {
        title: "Apply for the Verified badge",
        body: "Settings → Get verified. Enter your legal name and Ghana Card number and add a photo. We check it and let you know.",
        points: ["The badge shows across your storefront and on your payment page."],
      },
      {
        title: "Connect your own domain",
        body: "Settings → Custom domain. Enter a domain you own, like myshop.com, then add the DNS record we show you at your domain provider.",
      },
      {
        title: "Check and go live",
        body: "Tap Check status. DNS changes can take a while to spread. Once verified, your shop is live at your domain, and your Selltns link keeps working too.",
      },
    ],
  },
  {
    slug: "plans",
    title: "Plans and upgrading",
    summary: "What each plan includes, and how to move up.",
    category: "Team & account",
    minutes: 2,
    roles: ["OWNER"],
    adminHref: "/admin/upgrade",
    adminLabel: "Open Upgrade plan",
    covers: [
      "apps/web/src/lib/plan-tiers.ts",
      "apps/web/src/components/admin/plan-tier-cards.tsx",
      "apps/web/src/components/admin/upgrade-request-dialog.tsx",
      "apps/web/src/app/admin/(dashboard)/upgrade/page.tsx",
      "apps/api/src/billing/",
    ],
    steps: [
      {
        title: "Compare the plans",
        body: "Free gets you started with up to 20 products. Growth (GHS 70/mo) adds 150 products, unlimited collections and pre-orders, your own domain, 3 team seats and no Selltns badge. Pro (GHS 190/mo) is unlimited products and seats, 3 stores, deeper analytics and CSV export.",
      },
      {
        title: "Pay for the plan you want",
        body: "Upgrade plan lists where to send payment. Send it by Mobile Money or bank transfer and note your reference.",
      },
      {
        title: "Send your request",
        body: "Tap Request Growth or Request Pro, and add your payment reference or a note. We check the payment and switch your plan, usually within a day.",
        points: ["You'll get an email either way.", "Your requests and their status are listed under Your requests."],
      },
    ],
  },
  {
    slug: "report-a-problem",
    title: "Report a problem or share an idea",
    summary: "Tell the Selltns team when something breaks or could be better.",
    category: "Team & account",
    covers: [
      "apps/web/src/app/admin/(dashboard)/feedback/page.tsx",
      "apps/web/src/components/help/support-contact-form.tsx",
      "apps/api/src/support/",
    ],
    minutes: 1,
    adminHref: "/admin/feedback",
    adminLabel: "Open Report a problem",
    steps: [
      {
        title: "Open Report a problem",
        body: "In the sidebar, under the help links, tap Report a problem. On your phone it's in the More tab. Your name, email and shop are filled in for you.",
      },
      {
        title: "Say what it is",
        body: "Pick Something's broken, I have an idea or A question, then tell us more and tap Send.",
        points: [
          "For a problem, say what you tapped, what you expected and what happened instead.",
          "We can see which page you sent it from, so you don't need to paste the link.",
          "Problems and ideas go on an open list we work from, with your name, emails and phone numbers left out. Don't include passwords.",
        ],
      },
      {
        title: "We'll email you",
        body: "We answer questions by email. For a problem or an idea, we email you when it's fixed or built.",
      },
    ],
    tips: ["Customers can use the same form from your shop's Help page."],
  },
  {
    slug: "how-to-order",
    title: "How to order from a shop",
    summary: "Add things to your cart and send a request. No account, and you don't pay yet.",
    category: "Ordering",
    minutes: 2,
    audience: "customer",
    covers: [
      "apps/web/src/app/[slug]/cart/",
      "apps/web/src/app/[slug]/checkout/checkout-form.tsx",
      "apps/web/src/components/storefront/product-purchase.tsx",
      "apps/web/src/components/storefront/add-to-cart-button.tsx",
      "apps/web/src/components/storefront/product-grid.tsx",
      "apps/web/src/lib/storefront-filter.ts",
    ],
    video: { src: "/guides/how-to-order.mp4", poster: "/guides/how-to-order.jpg" },
    steps: [
      {
        title: "Add what you want to your cart",
        body: "Open a product, choose a size or colour if it asks, and tap Add to cart. Keep browsing and add as many things as you like.",
        points: [
          "In a big shop, search above the products by name, colour or product number, sort by price or newest, or tap On sale, In stock or a category to narrow the list.",
        ],
      },
      {
        title: "Review your order request",
        body: "Open your cart and tap through to checkout. Check the items and quantities. If something sold out while you were browsing, we'll tell you before you send.",
      },
      {
        title: "Add your details",
        body: "Enter your full name, a phone or WhatsApp number and your email. You don't need an account.",
        points: ["We email you a link to track your order.", "Pre-orders also ask for a WhatsApp number and delivery address."],
      },
      {
        title: "Send the request, and don't pay yet",
        body: "Tap Send order request. It's a request, not a final order: the shop checks everything is available first, then confirms. You go straight to your tracking page, and we email you the link too. It shows how to pay once the shop confirms.",
      },
    ],
    tips: ["You can also send your order to the shop on WhatsApp from your tracking page."],
  },
  {
    slug: "track-and-pay",
    title: "Track your order and pay",
    summary: "Your tracking link shows where your order is and, once it's confirmed, how to pay.",
    category: "Paying",
    minutes: 3,
    audience: "customer",
    covers: [
      "apps/web/src/app/[slug]/track/[token]/page.tsx",
      "apps/web/src/components/storefront/status-badge.tsx",
      "apps/web/src/components/storefront/payment-method-card.tsx",
      "apps/web/src/components/storefront/payment-safety-notice.tsx",
      "apps/web/src/app/[slug]/pay/page.tsx",
    ],
    video: { src: "/guides/track-and-pay.mp4", poster: "/guides/track-and-pay.jpg" },
    steps: [
      {
        title: "Open your tracking link",
        body: "It's in the email you got when you sent your request. It shows your items, the total and every status change, and updates on its own.",
      },
      {
        title: "Wait for the shop to confirm",
        body: "While it says Not confirmed yet, the shop is checking stock. Don't pay anything at this stage.",
      },
      {
        title: "Pay the shop directly",
        body: "Once it says Confirmed, ready for payment, the page lists the shop's Mobile Money and bank options. Copy the number, pay, and use your order reference.",
        points: [
          "Check that the recipient name matches the shop before you send money.",
          "A Verified badge means Selltns has checked who runs the shop.",
        ],
      },
      {
        title: "Watch it through to completed",
        body: "The shop marks your order Completed once it's paid and on its way. Download a PDF of your order any time from the same page.",
      },
    ],
    tips: [
      "Selltns never takes or holds your money. You pay the shop directly.",
      "Lost the email? Ask the shop for your tracking link.",
    ],
  },
  {
    slug: "cancel-or-change",
    title: "Change or cancel an order",
    summary: "Cancel from your tracking page, or message the shop to change something.",
    category: "Ordering",
    minutes: 2,
    audience: "customer",
    covers: ["apps/web/src/components/storefront/order-tracker.tsx", "apps/api/src/orders/orders.service.ts"],
    video: { src: "/guides/cancel-or-change.mp4", poster: "/guides/cancel-or-change.jpg" },
    steps: [
      {
        title: "Cancel from your tracking page",
        body: "While your order is Not confirmed yet or Confirmed, tap Cancel my order on your tracking page.",
      },
      {
        title: "Confirm it's you",
        body: "Enter the order reference from the email the shop sent you, then tap Yes, cancel it. The shop sees the order as cancelled straight away.",
      },
      {
        title: "Want a change instead?",
        body: "Message the shop on WhatsApp from your tracking page. If they change quantities, your tracking page shows the new items and total.",
      },
    ],
    tips: ["Already paid? Message the shop about a refund. Selltns doesn't hold payments, so refunds come from the shop."],
  },
  {
    slug: "preorders-and-custom",
    title: "Pre-orders and custom requests",
    summary: "Order things that are made for you, pay a deposit, and get updates as it's made.",
    category: "Paying",
    minutes: 2,
    audience: "customer",
    covers: [
      "apps/web/src/components/storefront/preorder-banner.tsx",
      "apps/web/src/components/storefront/bespoke-request-banner.tsx",
      "apps/web/src/app/[slug]/track/[token]/page.tsx",
    ],
    steps: [
      {
        title: "Spot a pre-order",
        body: "A pre-order shop or collection says so at the top: everything is made after you request it, with the timeline if the shop has given one.",
      },
      {
        title: "Pay the deposit once it's confirmed",
        body: "Some pre-orders ask for a deposit (a percentage) when the shop confirms, others ask for the full amount. Your tracking page shows exactly what to pay.",
      },
      {
        title: "Follow the updates",
        body: "The shop posts updates as your order is made, and you're emailed each time.",
      },
      {
        title: "Pay the balance when it's ready",
        body: "When it's ready, your tracking page says Your pre-order is ready and shows the balance to pay.",
      },
      {
        title: "Ask for something custom",
        body: "Don't see what you want? Some shops show Don't see what you're looking for? Tap it to message them on WhatsApp about a custom piece.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function audienceOf(guide: Guide): GuideAudience {
  return guide.audience ?? "owner";
}

/** Guides for one audience, in library order. */
export function guidesForAudience(audience: GuideAudience): Guide[] {
  return GUIDES.filter((g) => audienceOf(g) === audience);
}

/** Owner guides a team member with this role can act on. */
export function guidesFor(role: Role): Guide[] {
  return guidesForAudience("owner").filter((g) => !g.roles || g.roles.includes(role));
}
