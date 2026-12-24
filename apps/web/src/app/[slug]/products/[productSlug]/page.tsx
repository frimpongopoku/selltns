import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { getCollections, getProduct, getProducts, getTenantBySlug } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { discountedPrice, isOnSale } from "@/lib/pricing";
import { ProductPurchase } from "@/components/storefront/product-purchase";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { ProductCard } from "@/components/storefront/product-card";
import { getCanonicalUrl } from "@/lib/canonical";
import { jsonLdScriptProps, productJsonLd } from "@/lib/structured-data";
import { isCustomDomainRequest } from "@/lib/request-host";
import { storeHref } from "@/lib/store-href";
import { productPath } from "@/lib/product-path";
import { hasName, productName, productNumber } from "@/lib/product-name";

import { coverPosition } from "@/lib/image-focus";
import { productShareDescription } from "@/lib/share-text";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}): Promise<Metadata> {
  const { slug, productSlug } = await params;
  const tenant = await getTenantBySlug(slug).catch(() => null);
  if (!tenant) return { title: "Store not found" };
  const product = await getProduct(productSlug, tenant.id).catch(() => null);
  if (!product) return { title: "Product not found" };
  const name = productName(product);
  const title = product.seoTitle?.trim() || name;
  const description =
    product.seoDescription?.trim() ||
    product.description.replace(/\s+/g, " ").trim().slice(0, 160) ||
    `${name} from ${tenant.name}.`;
  const canonical = getCanonicalUrl(tenant, productPath(product));

  // The price (and any discount) is the single most useful line a shared
  // link's preview can show, so it leads — unless the owner wrote their own
  // sharing description.
  const socialDescription =
    product.seoDescription?.trim() ||
    productShareDescription({
      price: product.price,
      salePrice: isOnSale(product) ? discountedPrice(product) : null,
      description: product.description,
      shopName: tenant.name,
    });
  // Product photo, else the shop's share photo or logo — never the generic
  // Selltns card.
  const image = product.images[0] || tenant.shareImage || tenant.logoUrl;
  const images = image ? [{ url: image, alt: name }] : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description: socialDescription,
      url: canonical,
      type: "website",
      siteName: tenant.name,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: socialDescription,
      images,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}) {
  const { slug, productSlug } = await params;
  const tenant = await getTenantBySlug(slug).catch(() => null);
  if (!tenant) notFound();
  const product = await getProduct(productSlug, tenant.id).catch(() => null);
  if (!product) notFound();

  const [allProducts, allCollections, isCustomDomain] = await Promise.all([
    getProducts(tenant.id, true).catch(() => []),
    getCollections(tenant.id, true).catch(() => []),
    isCustomDomainRequest(),
  ]);
  const otherProducts = allProducts
    .filter((p) => p.id !== product.id && p.isActive)
    .slice(0, 4);
  const featuredIn = allCollections.filter(
    (c) => c.isActive && c.productIds.includes(product.id),
  );
  const availabilityText = !product.trackStock
    ? "In stock"
    : product.stock > 0
      ? `${product.stock} in stock`
      : "Out of stock";
  const named = hasName(product);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScriptProps(productJsonLd(tenant, product))}
      />
      <div className="grid animate-in fade-in-0 slide-in-from-bottom-2 grid-cols-1 gap-10 duration-500 lg:grid-cols-2 lg:gap-14">
        <ProductGallery
          images={product.images}
          videoUrls={product.videoUrls}
          alt={productName(product)}
          imageFocus={product.imageFocus}
        />
        <div>
          {product.preorder && (
            <p className="animate-in fade-in-0 zoom-in-95 mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-700 duration-300 dark:text-amber-400">
              <CalendarClock className="h-3.5 w-3.5" />
              Pre-order — made after you request it
            </p>
          )}
          {named ? (
            <h1 className="store-heading text-3xl font-semibold">{product.title}</h1>
          ) : (
            // No name: the price is the headline, under the product number.
            <>
              <p className="store-muted text-sm font-medium tracking-wide tabular-nums">
                {productNumber(product)}
              </p>
              <h1 className="sr-only">{productName(product)}</h1>
            </>
          )}
          <p className={named ? "mt-3 flex flex-wrap items-baseline gap-2" : "mt-1 flex flex-wrap items-baseline gap-2"}>
            {isOnSale(product) && (
              <span className="store-muted text-base line-through">
                {formatMoney(product.price)}
              </span>
            )}
            <span
              className={
                named ? "store-accent-text text-xl font-medium" : "store-accent-text text-3xl font-semibold tabular-nums"
              }
            >
              {formatMoney(discountedPrice(product))}
            </span>
            {isOnSale(product) && (
              <span className="inline-flex items-center rounded-full bg-red-600/90 px-2 py-0.5 text-xs font-medium text-white">
                Sale
              </span>
            )}
          </p>
          <p className="mt-6 max-w-md leading-relaxed store-muted">
            {product.description}
          </p>
          <dl className="store-muted mt-7 grid max-w-xs grid-cols-2 gap-y-3 text-sm">
            <dt>Item no.</dt>
            <dd className="text-[var(--store-fg)] tabular-nums">{productNumber(product)}</dd>
            {product.sku && (
              <>
                <dt>SKU</dt>
                <dd className="text-[var(--store-fg)]">{product.sku}</dd>
              </>
            )}
            {product.preorder ? (
              <>
                <dt>You pay now</dt>
                <dd className="text-[var(--store-fg)]">
                  {product.preorder.depositType === "FULL"
                    ? "Full amount"
                    : `${product.preorder.depositPercentage}% deposit`}
                </dd>
                {product.preorder.fulfillmentNote && (
                  <>
                    <dt>Timeline</dt>
                    <dd className="text-[var(--store-fg)]">{product.preorder.fulfillmentNote}</dd>
                  </>
                )}
              </>
            ) : (
              <>
                <dt>Availability</dt>
                <dd className="text-[var(--store-fg)]">{availabilityText}</dd>
              </>
            )}
          </dl>
          <div className="mt-9">
            <ProductPurchase product={product} />
          </div>
          <p className="store-muted mt-5 max-w-sm text-xs leading-relaxed">
            {product.preorder
              ? `This is a pre-order, made after you order it. You'll pay ${
                  product.preorder.depositType === "FULL"
                    ? "the full amount"
                    : `a ${product.preorder.depositPercentage}% deposit`
                } once we confirm, and we'll reach out for the rest (if any) when it's ready.`
              : "Adding to cart requests this item. You'll confirm details at checkout and we'll reach out to arrange payment once your order is confirmed."}
          </p>
        </div>
      </div>

      {featuredIn.length > 0 && (
        <section className="mt-16 border-t border-[var(--store-border)] pt-12 sm:mt-20 sm:pt-16">
          <h2 className="store-heading text-xl font-semibold sm:text-2xl">
            Featured in these collections
          </h2>
          <p className="store-muted mt-1.5 text-sm">
            This piece also appears in {featuredIn.length === 1 ? "this curated set" : "these curated sets"}.
          </p>
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {featuredIn.map((collection, i) => (
              <Link
                key={collection.id}
                href={storeHref(slug, isCustomDomain, `/collections/${collection.slug}`)}
                style={{ animationDelay: `${i * 60}ms` }}
                className="store-card group relative block aspect-[16/10] animate-in fade-in-0 slide-in-from-bottom-2 overflow-hidden fill-mode-both duration-500"
              >
                <div
                  className="absolute inset-0 bg-cover bg-top transition-transform duration-300 group-hover:scale-105"
                  style={{
                    backgroundImage: `url(${collection.coverImage})`,
                    backgroundPosition: coverPosition(collection),
                  }}
                />
                <div className="absolute inset-0 bg-black/35 transition-colors group-hover:bg-black/50" />
                <div className="absolute bottom-0 left-0 p-5">
                  <p className="store-heading text-lg text-white">{collection.title}</p>
                  <p className="text-xs text-white/80">
                    {collection.products.filter((p) => p.isActive).length} piece
                    {collection.products.filter((p) => p.isActive).length === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {otherProducts.length > 0 && (
        <section className="mt-16 border-t border-[var(--store-border)] pt-12 sm:mt-20 sm:pt-16">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="store-heading text-xl font-semibold sm:text-2xl">
                More from {tenant.name}
              </h2>
              <p className="store-muted mt-1.5 text-sm">Other pieces from this shop.</p>
            </div>
            <Link
              href={`${storeHref(slug, isCustomDomain, "")}#products`}
              className="store-nav-link store-accent-text shrink-0 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
            {otherProducts.map((p, i) => (
              <div
                key={p.id}
                style={{ animationDelay: `${i * 60}ms` }}
                className="h-full animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both duration-500"
              >
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
