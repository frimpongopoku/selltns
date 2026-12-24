import { getGuide, type GuideAudience } from "@/lib/guides";

// Common questions, answered in a sentence or two. Shown on /help (both
// audiences), on each shop's /help page (customers only) and under the
// guide each one belongs to. A FAQ tied to a guide inherits that guide's
// `covers`, so scripts/check-docs.mjs asks for it to be reviewed whenever the
// code it describes changes. Standalone FAQs list their own `covers`.

export interface Faq {
  id: string;
  q: string;
  a: string;
  audience: GuideAudience;
  /** The guide that explains this in full. */
  guide?: string;
  /** Repo-relative files this answer describes, beyond its guide's. */
  covers?: string[];
}

export const FAQS: Faq[] = [
  // ── Customers ───────────────────────────────────────────────
  {
    id: "need-account",
    audience: "customer",
    guide: "how-to-order",
    q: "Do I need an account to order?",
    a: "No. You add your name, a phone or WhatsApp number and your email when you send your order request. That's all.",
  },
  {
    id: "why-not-pay-now",
    audience: "customer",
    guide: "how-to-order",
    q: "Why can't I pay straight away?",
    a: "Your order starts as a request so the shop can check everything is available first. Once they confirm it, your tracking page shows how to pay. Don't pay before then.",
  },
  {
    id: "wheres-my-order",
    audience: "customer",
    guide: "track-and-pay",
    q: "Where's my order?",
    a: "Open the tracking link from your email. It shows your order's status and updates on its own as the shop moves it along. Lost the email? Ask the shop for the link.",
  },
  {
    id: "statuses",
    audience: "customer",
    guide: "track-and-pay",
    q: "What do the order statuses mean?",
    a: "Not confirmed yet: the shop is checking your request, so don't pay. Confirmed, ready for payment: pay using the options shown. Modified: the shop changed something, check the new total. Completed: paid and on its way. Cancelled: it isn't going ahead.",
    covers: ["apps/web/src/components/storefront/status-badge.tsx"],
  },
  {
    id: "how-to-pay",
    audience: "customer",
    guide: "track-and-pay",
    q: "How do I pay?",
    a: "Once your order is confirmed, your tracking page lists the shop's Mobile Money and bank details. You pay the shop directly and use your order reference.",
  },
  {
    id: "is-it-safe",
    audience: "customer",
    guide: "track-and-pay",
    q: "Is it safe to send money?",
    a: "Selltns doesn't take or hold your money: you pay the shop directly. Only pay a shop you trust, check the recipient name matches the shop exactly, and look for the Verified badge. If anything feels rushed or unfamiliar, message the shop before you send anything.",
  },
  {
    id: "verified-badge",
    audience: "customer",
    guide: "track-and-pay",
    q: "What does the Verified badge mean?",
    a: "Selltns has checked the identity of the person running the shop. You still pay them directly, so check the recipient name before you send money.",
    covers: ["apps/web/src/components/storefront/verified-badge.tsx"],
  },
  {
    id: "cancel",
    audience: "customer",
    guide: "cancel-or-change",
    q: "Can I cancel my order?",
    a: "Yes, while it's Not confirmed yet or Confirmed. Tap Cancel my order on your tracking page and enter the reference from your email.",
  },
  {
    id: "change",
    audience: "customer",
    guide: "cancel-or-change",
    q: "Can I change my order?",
    a: "Message the shop on WhatsApp from your tracking page. If they change it, your tracking page shows the new items and total.",
  },
  {
    id: "refund",
    audience: "customer",
    guide: "cancel-or-change",
    q: "How do refunds work?",
    a: "Refunds come from the shop, because you paid them directly. Message them from your tracking page.",
  },
  {
    id: "paid-still-confirmed",
    audience: "customer",
    guide: "track-and-pay",
    q: "I've paid. Why does it still say Confirmed?",
    a: "The shop marks your order Completed after they've checked your payment arrived and sent it out. If it's been a while, message them with your order reference.",
  },
  {
    id: "deposit",
    audience: "customer",
    guide: "preorders-and-custom",
    q: "What's a deposit on a pre-order?",
    a: "Pre-order items are made after you order them. Some shops ask for part of the price (a deposit) when they confirm, and the rest when it's ready. Your tracking page shows what to pay at each stage.",
  },
  {
    id: "no-email",
    audience: "customer",
    guide: "track-and-pay",
    q: "I didn't get an email.",
    a: "Check your spam folder first. You also go straight to your tracking page after sending a request, so it may still be open in your browser. If not, ask the shop to send you the link.",
  },

  // ── Shop owners ─────────────────────────────────────────────
  {
    id: "store-search",
    audience: "owner",
    guide: "add-products",
    q: "Can customers search my shop?",
    a: "Yes, once you have 8 or more products. Above your products there's a search box, a sort menu (featured, newest, price), and buttons for On sale, In stock and your most-used tags. Featured keeps the order you set. A filtered view has its own link, so customers can share it.",
  },
  {
    id: "policies",
    audience: "owner",
    guide: "storefront",
    q: "How do I add a delivery, returns or privacy page?",
    a: "Configure pages → Policies. Write your delivery & returns, privacy policy and terms, or start from an example and change it. Each one you save gets its own page, linked at the bottom of your shop. Until you write a privacy policy, the Privacy link shows Selltns' policy.",
  },
  {
    id: "spreadsheet",
    audience: "owner",
    guide: "add-products",
    q: "Can I edit my products in Excel or Google Sheets?",
    a: "Yes. On Products, tap Spreadsheet → Download. Change names, descriptions, tags, prices, stock, sizes or colors, keep the Number column, and upload the file. You'll see every change before it's saved. New products still need adding in Selltns, with their photos.",
  },
  {
    id: "share-preview",
    audience: "owner",
    guide: "share",
    q: "Can I change what my link shows when I share it on WhatsApp?",
    a: "Yes. Settings → Store profile → Search & sharing sets the photo, title and description for your shop's link. Each product has the same section at the bottom of its page. WhatsApp and Facebook keep old previews for a while, so a link you shared before may take a day to update.",
  },
  {
    id: "social-links",
    audience: "owner",
    guide: "getting-started",
    q: "How do I add my Instagram or TikTok to my shop?",
    a: "Settings → Store profile → Social media. Paste the link to your profile or type your username, then tap Save. The icons appear at the bottom of every page of your shop.",
  },
  {
    id: "collection-order",
    audience: "owner",
    guide: "collections",
    q: "Can I choose which collection shows first on my shop?",
    a: "Yes. On Collections, tap Arrange, move collections up or down and tap Save order. Ones you haven't placed show after, newest first.",
  },
  {
    id: "suggest-feature",
    audience: "owner",
    guide: "report-a-problem",
    q: "Can I suggest a feature?",
    a: "Yes. Tap Report a problem (it's in the More tab on your phone), pick I have an idea and tell us what you'd use it for. We'll email you if we build it.",
  },
  {
    id: "report-privacy",
    audience: "owner",
    guide: "report-a-problem",
    q: "Who can see what I report?",
    a: "Your name, email and shop are only seen by the Selltns team. To get fixes done faster, the text of problems and ideas goes on an open list with emails, phone numbers and order links removed. Questions are never on it. So don't put passwords or anything private in a report.",
  },
  {
    id: "use-on-phone",
    audience: "owner",
    guide: "phone-admin",
    q: "Can I run my shop from my phone?",
    a: "Yes. On a phone the admin has tabs at the bottom (Home, Orders, Products and More) and a + button for adding anything. You can confirm orders, message customers on WhatsApp and record sales without a computer.",
  },
  {
    id: "cost",
    audience: "owner",
    guide: "plans",
    q: "How much does Selltns cost?",
    a: "You can start free with up to 20 products. Growth is GHS 70 a month and Pro is GHS 190 a month for more products, team seats, your own domain and more.",
  },
  {
    id: "commission",
    audience: "owner",
    guide: "payments",
    q: "Does Selltns take a cut of my sales?",
    a: "No. Customers pay you directly by Mobile Money or bank transfer. Selltns never touches the money.",
  },
  {
    id: "check-payment",
    audience: "owner",
    guide: "orders",
    q: "A customer says they've paid. How do I check?",
    a: "Check your Mobile Money or bank account. Selltns can't see payments, so only mark an order Completed once the money has actually arrived.",
  },
  {
    id: "stock-not-changing",
    audience: "owner",
    guide: "add-products",
    q: "Why isn't my stock going down?",
    a: "New products are always in stock until you turn that off. Switch off Always in stock on a product and enter how many you have. Stock then comes off when you confirm an order and goes back if a confirmed order is cancelled.",
  },
  {
    id: "hide-product",
    audience: "owner",
    guide: "add-products",
    q: "Can I hide a product without deleting it?",
    a: "Yes. Switch the product off and it disappears from your shop. Switch it back on any time.",
  },
  {
    id: "whatsapp-orders",
    audience: "owner",
    guide: "record-order",
    q: "I got an order on WhatsApp or in person. Can I add it?",
    a: "Yes. Go to Orders → Record an order, or on a phone tap + and choose Record a sale. It's tracked like any other order, including stock and revenue.",
  },
  {
    id: "team-add-products",
    audience: "owner",
    guide: "photo-drop",
    q: "How can my team add products without access to my admin?",
    a: "Share a Photo Drop link for new photos and details, or a Team sheet link to suggest changes to existing products. Nothing goes live until you review it.",
  },
  {
    id: "drop-vs-sheet",
    audience: "owner",
    guide: "team-sheet",
    q: "What's the difference between Photo Drop and the Team sheet?",
    a: "Photo Drop is for new items: your team sends photos and details, and you turn them into products. The Team sheet is for products you already have: your team suggests changes to names, prices and stock, and you publish the ones you approve.",
  },
  {
    id: "customer-cancel",
    audience: "owner",
    guide: "orders",
    q: "Can customers cancel an order themselves?",
    a: "Yes, from their tracking link while the order is Pending or Confirmed. They need the reference from their email, and you'll see the order as Cancelled.",
    covers: ["apps/web/src/components/storefront/order-tracker.tsx"],
  },
  {
    id: "own-domain",
    audience: "owner",
    guide: "trust",
    q: "Can I use my own domain?",
    a: "Yes, on Growth and Pro. Settings → Custom domain walks you through it, and your selltns.com link keeps working.",
  },
  {
    id: "get-verified",
    audience: "owner",
    guide: "trust",
    q: "How do I get the Verified badge?",
    a: "Go to Settings → Get verified and submit your details. We review them and let you know. The badge shows customers we've checked who runs the shop.",
  },
  {
    id: "roles",
    audience: "owner",
    guide: "team",
    q: "What can each team member do?",
    a: "Owners can do everything, including team, billing and domain. Managers handle products, orders, collections and payments. Staff handle orders and product edits.",
  },
  {
    id: "something-broken",
    audience: "owner",
    guide: "report-a-problem",
    q: "Something isn't working in my dashboard.",
    a: "Tap Report a problem, pick Something's broken and say what you were doing when it happened. We can see which page you sent it from, and we'll email you when it's fixed.",
    covers: ["apps/web/src/components/help/help-center.tsx"],
  },
];

/** Every file a FAQ describes: its own covers plus its guide's. */
export function faqCovers(faq: Faq): string[] {
  return [...(faq.covers ?? []), ...(faq.guide ? (getGuide(faq.guide)?.covers ?? []) : [])];
}

export function faqsFor(audience: GuideAudience): Faq[] {
  return FAQS.filter((f) => f.audience === audience);
}

export function faqsForGuide(slug: string): Faq[] {
  return FAQS.filter((f) => f.guide === slug);
}
