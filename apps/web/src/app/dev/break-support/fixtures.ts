import type { SupportTicket, SupportTicketCounts, SupportTicketDetail } from "@/lib/superadmin-types";

// Fixtures for the dev-only break-support route. "worst" is realistic data
// that kind demo data hides: long names and emails, an unbroken URL, a
// one-character question, emoji and diacritics, raw markup, counts in the
// thousands. Keep it — it's the regression test for these screens.

const base = {
  pageUrl: "",
  tenantId: null,
  tenant: null,
  audience: "platform" as const,
  userAgent: "",
  githubIssueNumber: null,
  githubIssueUrl: null,
  resolvedAt: null,
};

export const DEMO: SupportTicket[] = [
  { ...base, id: "d1", name: "Ama Owusu", email: "ama@gmail.com", message: "The Confirm button does nothing on my phone.", kind: "bug", status: "new", createdAt: "2026-12-20T10:00:00Z", tenantId: "t1", tenant: { id: "t1", name: "Ama's Closet", slug: "amas-closet" } },
  { ...base, id: "d2", name: "Kofi Mensah", email: "kofi@yahoo.com", message: "Could customers pay with card?", kind: "suggestion", status: "new", createdAt: "2026-12-19T10:00:00Z" },
  { ...base, id: "d3", name: "Esi Asante", email: "esi@gmail.com", message: "How do I change my shop link?", kind: "question", status: "new", createdAt: "2026-12-18T10:00:00Z" },
];

const LONG_URL = "https://selltns.com/northwind-industries-holdings-fashion-house/track/cmy1yl0s60000hy1guxat976vcmy1yl0s60000hy1gu";
const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 13; TECNO CK7n Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36 Instagram 312.0.0.32.112 Android (33/13; 480dpi; 1080x2400; TECNO; TECNO CK7n; TECNO-CK7n; mt6789; en_GB; 549176425)";

export const WORST: SupportTicket[] = [
  {
    ...base,
    id: "w1",
    name: "Aleksandra Wiśniewska-Kowalczyk",
    email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
    message: `${LONG_URL} doesn't load for my customer, it just spins forever on her phone and then shows a white page`,
    kind: "bug",
    status: "in_progress",
    createdAt: "2026-12-24T09:12:00Z",
    tenantId: "t2",
    tenant: { id: "t2", name: "Northwind Industries Holdings Fashion House & Accessories", slug: "northwind-industries-holdings-fashion-house" },
    githubIssueNumber: 1284,
    githubIssueUrl: "https://github.com/frimpongopoku/selltns/issues/1284",
  },
  { ...base, id: "w2", name: "Jo", email: "jo@x.co", message: "?", kind: "question", status: "new", createdAt: "2026-12-24T08:00:00Z" },
  {
    ...base,
    id: "w3",
    name: "🌸 Akosua",
    email: "akosua🌸@gmail.com",
    message: "\n\n\nCould you add a way to send the whole price list as one picture on WhatsApp? Right now I screenshot every product one by one and it takes me an hour every Saturday morning before the market opens.",
    kind: "suggestion",
    status: "new",
    createdAt: "2026-12-23T22:40:00Z",
    audience: "biibisoft",
  },
  { ...base, id: "w4", name: "Nguyễn Thị Phương Thảo", email: "thao@gmail.com", message: "<b>Price</b> shows &amp; instead of & on my receipt **sometimes**", kind: "bug", status: "done", createdAt: "2026-12-01T12:00:00Z", resolvedAt: "2026-12-02T12:00:00Z" },
  { ...base, id: "w5", name: "x", email: "a@b.cd", message: "Ok", kind: "suggestion", status: "new", createdAt: "2025-01-01T00:00:00Z" },
];

export const WORST_COUNTS: SupportTicketCounts = { new: 1284, in_progress: 1, done: 0 };
export const DEMO_COUNTS: SupportTicketCounts = { new: 3, in_progress: 0, done: 12 };
export const ONE_COUNTS: SupportTicketCounts = { new: 1, in_progress: 0, done: 0 };
export const EMPTY_COUNTS: SupportTicketCounts = { new: 0, in_progress: 0, done: 0 };

export const HUGE: SupportTicket[] = Array.from({ length: 200 }, (_, i) => ({
  ...WORST[i % WORST.length],
  id: `h${i}`,
}));

const LONG_MESSAGE = [
  "Hi, so this has happened three times now this week.",
  "",
  `When my customer opens ${LONG_URL} on her phone it just spins and then shows a white page. I tried on my own phone too (Tecno Camon 20) and the same thing happens, but on my laptop it's fine.`,
  "",
  "Steps:",
  "1. Customer orders",
  "2. I confirm the order and the email goes out",
  "3. She taps the tracking link from Gmail",
  "4. White page",
  "",
  "She ended up sending me the money on MoMo directly but now the order still says Not confirmed yet and I don't know how to mark it paid without confusing her. Please help, Christmas orders are coming in and I have 40 of them this week alone.",
].join("\n");

export const WORST_DETAIL: SupportTicketDetail = {
  ...WORST[0],
  name: "Bartholomew Fitzgerald-Montgomery III",
  message: LONG_MESSAGE,
  pageUrl: `${LONG_URL}?utm_source=whatsapp&utm_medium=status&utm_campaign=christmas-2026-northwind&fbclid=IwAR3xYz`,
  userAgent: ANDROID_UA,
  resolvedAt: "2026-12-24T18:00:00Z",
  githubIssueNumber: null,
  githubIssueUrl: null,
  githubConfigured: true,
  githubRepo: "frimpongopoku/selltns",
  githubDraft: {
    title: `${LONG_URL} doesn't load for my customer, it just spins…`,
    body: `${LONG_MESSAGE}\n\n---\n**Page:** \`/:shop/track/:id\`\n**Device:** ${ANDROID_UA}\n**Selltns ticket:** \`w1\``,
  },
};

export const DEMO_DETAIL: SupportTicketDetail = {
  ...DEMO[0],
  pageUrl: "https://selltns.com/amas-closet/track/abc",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
  githubConfigured: false,
  githubRepo: null,
  githubDraft: { title: "The Confirm button does nothing on my phone.", body: "The Confirm button does nothing on my phone." },
};

export const WORST_USER = {
  name: "Aleksandra Wiśniewska-Kowalczyk",
  email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
};
