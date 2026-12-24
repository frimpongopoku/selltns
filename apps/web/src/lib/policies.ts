// A shop's own policy pages (Configure pages → Policies), shown at
// /policies/<kind> on its storefront. Kinds match POLICY_KINDS on the API.
export type PolicyKind = "delivery" | "privacy" | "terms";

export const POLICIES: {
  kind: PolicyKind;
  title: string;
  footer: string;
  hint: string;
  starter: string;
}[] = [
  {
    kind: "delivery",
    title: "Delivery & returns",
    footer: "Delivery",
    hint: "Where you deliver, how long it takes, what it costs, and whether you take returns or exchanges.",
    starter: `Where we deliver
We deliver within Accra and send orders to other regions by bus or courier.

How long it takes
Orders in Accra arrive in 1 to 2 days after payment. Other regions take 2 to 4 days.

Delivery fees
Delivery is paid by the customer and depends on your location. We'll confirm the fee with your order.

Returns and exchanges
Tell us within 2 days of receiving your order if something is wrong. Items must be unused and in their original packaging. We don't refund delivery fees.`,
  },
  {
    kind: "privacy",
    title: "Privacy policy",
    footer: "Privacy",
    hint: "What customer details you keep and what you use them for.",
    starter: `What we collect
When you order, we keep your name, phone or WhatsApp number, email and delivery location.

How we use it
We use your details only to confirm, deliver and support your order. We don't sell or share them, except with the rider or courier who delivers your order.

Your choices
Ask us any time to see, correct or delete your details.`,
  },
  {
    kind: "terms",
    title: "Terms",
    footer: "Terms",
    hint: "The rules for buying from you: payment, availability and pricing.",
    starter: `Orders
Your order is a request until we confirm it. Please don't pay before we confirm.

Payment
Pay using the details on your order's payment page once it's confirmed. We start preparing your order when payment arrives.

Prices and availability
Prices can change and items can sell out. If something in your order isn't available, we'll tell you before you pay.`,
  },
];

export const policyMeta = (kind: string) =>
  POLICIES.find((p) => p.kind === kind);

/** Which policy pages exist, in display order. */
export const writtenPolicies = (
  policies: Partial<Record<PolicyKind, string>> | undefined,
) => POLICIES.filter((p) => policies?.[p.kind]?.trim()).map((p) => p.kind);
