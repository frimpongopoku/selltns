"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { isOnSale } from "@/lib/pricing";
import {
  applyView,
  DEFAULT_VIEW,
  isOutOfStock,
  SORTS,
  topTags,
  viewToQuery,
  type ProductView,
  type Sort,
} from "@/lib/storefront-filter";
import { ProductCard } from "./product-card";

// Below this, a search box and sort menu are more clutter than help.
const TOOLS_FROM = 8;

const items = (n: number) =>
  `${n.toLocaleString("en-GH")} item${n === 1 ? "" : "s"}`;

export function ProductGrid({
  products,
  initialView = DEFAULT_VIEW,
  heading,
  emptyText = "No products yet. Check back soon.",
}: {
  products: Product[];
  initialView?: ProductView;
  /** Shown with the item count; leave out where the page has its own title. */
  heading?: string;
  emptyText?: string;
}) {
  const [view, setView] = useState(initialView);
  // Cards fade in on first load only; while someone types, new results
  // should just be there.
  const [settled, setSettled] = useState(false);
  const shown = useMemo(() => applyView(products, view), [products, view]);
  const tags = useMemo(() => topTags(products), [products]);
  const anyOnSale = products.some(isOnSale);
  const anyOut = products.some(isOutOfStock);
  const tools = products.length >= TOOLS_FROM;
  const filtered = shown.length !== products.length;

  function update(patch: Partial<ProductView>) {
    const next = { ...view, ...patch };
    setView(next);
    setSettled(true);
    // Keep the view in the address so it can be shared or survive a reload,
    // without adding a history entry per keystroke.
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${viewToQuery(next)}`,
    );
  }

  const chip = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
      active
        ? "border-[var(--store-primary)] bg-[var(--store-primary)] text-[var(--store-primary-fg)]"
        : "border-[var(--store-border)] hover:bg-[var(--store-hover-bg)]"
    }`;

  return (
    <>
      {(heading || (tools && filtered)) && (
        <div className="flex items-baseline justify-between gap-3">
          {heading ? (
            <h2 className="store-heading text-2xl font-semibold">{heading}</h2>
          ) : (
            <span />
          )}
          <span
            className="store-muted shrink-0 text-sm tabular-nums"
            aria-live="polite"
          >
            {filtered
              ? `${shown.length.toLocaleString("en-GH")} of ${items(products.length)}`
              : items(products.length)}
          </span>
        </div>
      )}

      {tools && (
        <div className="mt-6 flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search products</span>
              <Search className="store-muted pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
              <input
                type="search"
                inputMode="search"
                enterKeyHint="search"
                maxLength={100}
                value={view.q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search products"
                className="store-input h-11 w-full pr-10 pl-10 text-base sm:text-sm [&::-webkit-search-cancel-button]:hidden"
              />
              {view.q && (
                <button
                  type="button"
                  onClick={() => update({ q: "" })}
                  aria-label="Clear search"
                  className="store-muted absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full hover:text-[var(--store-fg)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <label className="shrink-0">
              <span className="sr-only">Sort by</span>
              <select
                value={view.sort}
                onChange={(e) => update({ sort: e.target.value as Sort })}
                className="store-input h-11 w-full cursor-pointer px-3.5 text-base sm:w-auto sm:text-sm"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {(anyOnSale || anyOut || tags.length > 1) && (
            // One scrolling row on a phone, so filters never push the
            // products down the page; wraps on wider screens.
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {anyOnSale && (
                <button
                  type="button"
                  aria-pressed={view.sale}
                  onClick={() => update({ sale: !view.sale })}
                  className={chip(view.sale)}
                >
                  On sale
                </button>
              )}
              {anyOut && (
                <button
                  type="button"
                  aria-pressed={view.inStock}
                  onClick={() => update({ inStock: !view.inStock })}
                  className={chip(view.inStock)}
                >
                  In stock
                </button>
              )}
              {tags.length > 1 &&
                tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={view.tag === t}
                    onClick={() => update({ tag: view.tag === t ? null : t })}
                    className={`${chip(view.tag === t)} max-w-[14rem] truncate capitalize`}
                    title={t}
                  >
                    {t}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {products.length === 0 ? (
        <p className="store-muted mt-8">{emptyText}</p>
      ) : shown.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-3">
          <p className="store-muted break-words">
            {view.q.trim() ? (
              <>Nothing matches &ldquo;{view.q.trim()}&rdquo;.</>
            ) : (
              "Nothing matches these filters."
            )}
          </p>
          <button
            type="button"
            onClick={() => update(DEFAULT_VIEW)}
            className="rounded-full border border-[var(--store-border)] px-4 py-2 text-sm hover:bg-[var(--store-hover-bg)]"
          >
            Show all products
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {shown.map((product, i) => (
            <div
              key={product.id}
              style={
                settled
                  ? undefined
                  : { animationDelay: `${Math.min(i, 8) * 50}ms` }
              }
              className={
                settled
                  ? "h-full"
                  : "h-full animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both duration-500"
              }
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
