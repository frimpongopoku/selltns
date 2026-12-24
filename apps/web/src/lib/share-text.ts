import { formatMoney } from "./format";
import { getCanonicalUrl } from "./canonical";
import type { Tenant } from "./types";

// Link-preview text, shared by the storefront's generateMetadata and the
// admin's "How a shared link looks" preview so the two never disagree.

/**
 * "GH₵250 · Soft felt fascinator in wine" — price first (the most useful
 * thing a preview can show), then the description, or "From <shop>" when
 * there's none, so it never ends in a dangling dash.
 */
export function productShareDescription({
  price,
  salePrice,
  description,
  shopName,
}: {
  price: number | null;
  salePrice?: number | null;
  description: string;
  shopName: string;
}): string {
  const priceLine =
    price == null
      ? ""
      : salePrice != null
        ? `Now ${formatMoney(salePrice)} (was ${formatMoney(price)})`
        : formatMoney(price);
  const body = description.replace(/\s+/g, " ").trim() || `From ${shopName}`;
  const text = priceLine ? `${priceLine} · ${body}` : body;
  return text.length > 200 ? `${text.slice(0, 199).trimEnd()}…` : text;
}

/** The host a shop's links show, e.g. "facinated.com" or "selltns.com". */
export function shareDomain(tenant: Tenant): string {
  return new URL(getCanonicalUrl(tenant)).host.replace(/^www\./, "");
}
