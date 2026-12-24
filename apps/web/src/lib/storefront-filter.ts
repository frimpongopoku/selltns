import { discountedPrice, isOnSale } from "./pricing";
import type { Product } from "./types";

// Search, filter and sort for a shop's product grid. Pure, so the server
// can apply the same view a shared link asks for before the page loads.

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;
export type Sort = (typeof SORTS)[number]["value"];

export type ProductView = {
  q: string;
  sort: Sort;
  tag: string | null;
  sale: boolean;
  inStock: boolean;
};
export const DEFAULT_VIEW: ProductView = {
  q: "",
  sort: "featured",
  tag: null,
  sale: false,
  inStock: false,
};

export const isOutOfStock = (p: Product) =>
  p.trackStock && p.stock <= 0 && !p.preorder;

const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function matches(p: Product, words: string[]): boolean {
  const hay = fold(
    [
      p.title,
      p.description,
      ...p.tags,
      ...(p.colors ?? []),
      ...(p.sizes ?? []),
    ].join(" "),
  );
  return words.every((w) => {
    const n = w.replace(/^#/, "");
    // "12" or "#12" also finds product number 12.
    if (/^\d+$/.test(n) && String(p.number) === n) return true;
    return hay.includes(w);
  });
}

export function applyView(products: Product[], v: ProductView): Product[] {
  const words = fold(v.q).split(/\s+/).filter(Boolean);
  const list = products.filter(
    (p) =>
      (!words.length || matches(p, words)) &&
      (!v.tag || p.tags.includes(v.tag)) &&
      (!v.sale || isOnSale(p)) &&
      (!v.inStock || !isOutOfStock(p)),
  );
  if (v.sort === "newest")
    list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (v.sort === "price-asc")
    list.sort((a, b) => discountedPrice(a) - discountedPrice(b));
  if (v.sort === "price-desc")
    list.sort((a, b) => discountedPrice(b) - discountedPrice(a));
  return list;
}

/** Most-used tags first, for the filter chips. */
export function topTags(products: Product[], limit = 12): string[] {
  const counts = new Map<string, number>();
  for (const p of products)
    for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([t]) => t);
}

export function viewFromParams(
  sp: Record<string, string | string[] | undefined>,
): ProductView {
  const one = (k: string) =>
    typeof sp[k] === "string" ? (sp[k] as string) : "";
  const sort = SORTS.some((s) => s.value === one("sort"))
    ? (one("sort") as Sort)
    : "featured";
  return {
    q: one("q").slice(0, 100),
    sort,
    tag: one("tag") || null,
    sale: one("sale") === "1",
    inStock: one("stock") === "1",
  };
}

export function viewToQuery(v: ProductView): string {
  const p = new URLSearchParams();
  if (v.q.trim()) p.set("q", v.q.trim());
  if (v.sort !== "featured") p.set("sort", v.sort);
  if (v.tag) p.set("tag", v.tag);
  if (v.sale) p.set("sale", "1");
  if (v.inStock) p.set("stock", "1");
  const s = p.toString();
  return s ? `?${s}` : "";
}
