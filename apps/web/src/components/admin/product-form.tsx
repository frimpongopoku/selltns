"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { GalleryPicker } from "@/components/admin/gallery-picker";
import { TagInput } from "@/components/admin/tag-input";
import { VideoLinksInput } from "@/components/admin/video-links-input";
import { createProduct, deleteProduct, updateProduct } from "@/lib/api";
import type { Product } from "@/lib/types";
import { MAX_OPTIONS } from "@/lib/item-options";

import { priceInput, toPesewas } from "@/lib/money";
import { ChevronDown } from "lucide-react";
import { SearchSharingFields } from "@/components/admin/search-sharing-fields";
import { productShareDescription } from "@/lib/share-text";
export function ProductForm({
  tenantId,
  product,
  onSaved,
  shopName,
  shareDomain = "selltns.com",
}: {
  tenantId: string;
  product?: Product;
  /** For the link-preview card in Search & sharing. */
  shopName?: string;
  shareDomain?: string;
  /** When provided, called instead of navigating to the products list on success. */
  onSaved?: (saved: Product) => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(product?.seoDescription ?? "");
  const [price, setPrice] = useState(priceInput(product?.price));
  const [onSale, setOnSale] = useState(product?.discountPrice != null);
  const [discountPrice, setDiscountPrice] = useState(priceInput(product?.discountPrice));
  const [customAffiliatePrice, setCustomAffiliatePrice] = useState(
    product?.affiliatePrice != null,
  );
  const [affiliatePrice, setAffiliatePrice] = useState(priceInput(product?.affiliatePrice));
  const [sku, setSku] = useState(product?.sku ?? "");
  const [stock, setStock] = useState(String(product?.stock ?? ""));
  const [alwaysInStock, setAlwaysInStock] = useState(!(product?.trackStock ?? false));
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [videoUrls, setVideoUrls] = useState<string[]>(product?.videoUrls ?? []);
  const [tags, setTags] = useState<string[]>(product?.tags ?? []);
  const [sizes, setSizes] = useState<string[]>(product?.sizes ?? []);
  const [colors, setColors] = useState<string[]>(product?.colors ?? []);
  const [saving, setSaving] = useState(false);
  const numericPreviewPrice = toPesewas(price);
  const numericPreviewDiscount = toPesewas(discountPrice);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericPrice = toPesewas(price);
    if (numericPrice === null) {
      toast.error("Enter a price, like 50 or 4.99");
      return;
    }
    const numericDiscountPrice = onSale ? toPesewas(discountPrice) : null;
    if (onSale && (numericDiscountPrice === null || numericDiscountPrice <= 0 || numericDiscountPrice >= numericPrice)) {
      toast.error("Discount price must be more than 0 and lower than the price");
      return;
    }
    const numericAffiliatePrice = customAffiliatePrice ? toPesewas(affiliatePrice) : null;
    if (
      customAffiliatePrice &&
      (numericAffiliatePrice === null || numericAffiliatePrice <= 0 || numericAffiliatePrice >= numericPrice)
    ) {
      toast.error("Affiliate price must be more than 0 and lower than the price");
      return;
    }
    setSaving(true);
    const payload = {
      title,
      description,
      seoTitle,
      seoDescription,
      price: numericPrice,
      discountPrice: numericDiscountPrice,
      affiliatePrice: numericAffiliatePrice,
      sku,
      stock: Number(stock) || 0,
      trackStock: !alwaysInStock,
      isActive,
      images,
      videoUrls,
      tags,
      sizes,
      colors,
    };
    try {
      const saved = product
        ? await updateProduct(product.id, tenantId, payload)
        : await createProduct(tenantId, payload);
      toast.success(product ? "Product updated" : "Product created");
      if (onSaved) {
        onSaved(saved);
      } else {
        router.push("/admin/products");
      }
      router.refresh();
    } catch {
      toast.error("Something went wrong");
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!product) return;
    await deleteProduct(product.id, tenantId);
    toast.success("Product deleted");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-6">
      <div>
        <Label>Images</Label>
        <div className="mt-1.5">
          <GalleryPicker
            tenantId={tenantId}
            selected={images}
            onChange={setImages}
            showCover
            positions={product?.imageFocus}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="title">Name</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={product ? `Item #${product.number}` : "Optional"}
          className="mt-1.5"
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          Optional. Without a name, customers see the price and item number
          {product ? ` (#${product.number})` : ""} instead.
        </p>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1.5"
        />
      </div>

      <div>
        <Label>Tags</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          Helps you find this product later — search by tag in the products list.
        </p>
        <div className="mt-1.5">
          <TagInput tags={tags} onChange={setTags} placeholder="Add a tag…" />
        </div>
      </div>

      <div>
        <Label>Videos</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          Add YouTube or TikTok links to show alongside your photos — great for fit,
          styling, or a quick demo.
        </p>
        <div className="mt-1.5">
          <VideoLinksInput videos={videoUrls} onChange={setVideoUrls} />
        </div>
      </div>

      <div>
        <Label>Sizes &amp; colors</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          Optional. Customers pick one of each before adding to cart. Press Enter or comma
          after each one.
        </p>
        <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
          <TagInput
            tags={sizes}
            onChange={setSizes}
            placeholder="Sizes, e.g. S, M, L"
            preserveCase
            maxTags={MAX_OPTIONS}
          />
          <TagInput
            tags={colors}
            onChange={setColors}
            placeholder="Colors, e.g. Black, Red"
            preserveCase
            maxTags={MAX_OPTIONS}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="price">Price (GHS)</Label>
          <Input id="price" inputMode="decimal" placeholder="0.00" required value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} className="mt-1.5" />
        </div>
        {!alwaysInStock && (
          <div>
            <Label htmlFor="stock">Stock</Label>
            <Input id="stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="mt-1.5" />
          </div>
        )}
      </div>

      <div className="flex items-start gap-3">
        <Switch checked={alwaysInStock} onCheckedChange={setAlwaysInStock} className="mt-0.5" />
        <div>
          <Label>Always in stock</Label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            For made-to-order or otherwise unlimited items — this product never shows as
            &quot;Out of stock&quot;, no matter the stock count.
          </p>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <div className="flex items-start gap-3">
          <Switch
            checked={onSale}
            onCheckedChange={(checked) => {
              setOnSale(checked);
              if (!checked) setDiscountPrice("");
            }}
            className="mt-0.5"
          />
          <div>
            <Label>Discount</Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Shows the regular price crossed out next to a lower price. Turn off anytime to
              go back to the regular price.
            </p>
          </div>
        </div>
        {onSale && (
          <div className="mt-3 max-w-[180px]">
            <Label htmlFor="discountPrice">Discount price (GHS)</Label>
            <Input
              id="discountPrice"
              inputMode="decimal"
              required
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              className="mt-1.5"
            />
          </div>
        )}
      </div>

      <div className="rounded-lg border p-4">
        <div className="flex items-start gap-3">
          <Switch
            checked={customAffiliatePrice}
            onCheckedChange={(checked) => {
              setCustomAffiliatePrice(checked);
              if (!checked) setAffiliatePrice("");
            }}
            className="mt-0.5"
          />
          <div>
            <Label>Affiliate price</Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              What affiliates pay when they resell this — off means they pay your regular
              price.
            </p>
          </div>
        </div>
        {customAffiliatePrice && (
          <div className="mt-3 max-w-[180px]">
            <Label htmlFor="affiliatePrice">Affiliate price (GHS)</Label>
            <Input
              id="affiliatePrice"
              inputMode="decimal"
              required
              value={affiliatePrice}
              onChange={(e) => setAffiliatePrice(e.target.value)}
              className="mt-1.5"
            />
          </div>
        )}
      </div>

      <details className="group rounded-lg border" open={!!(seoTitle || seoDescription) || undefined}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          <span>
            Search &amp; sharing
            <span className="block text-xs font-normal text-muted-foreground">
              What Google and shared links show for this product.
            </span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t p-3.5">
          <SearchSharingFields
            idPrefix="product"
            title={seoTitle}
            description={seoDescription}
            onTitleChange={setSeoTitle}
            onDescriptionChange={setSeoDescription}
            fallbackTitle={title.trim() || "Your product name"}
            fallbackDescription={productShareDescription({
              price: numericPreviewPrice,
              salePrice: onSale ? numericPreviewDiscount : null,
              description,
              shopName: shopName ?? "your shop",
            })}
            image={images[0]}
            domain={shareDomain}
          />
        </div>
      </details>

      <div className="flex items-start gap-3">
        <Switch checked={isActive} onCheckedChange={setIsActive} className="mt-0.5" />
        <div>
          <Label>Live</Label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            When off, this product is hidden from your storefront and can&apos;t be added to
            collections.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : product ? "Save changes" : "Create product"}
        </Button>
        {product && (
          <Button type="button" variant="destructive" onClick={handleDelete}>
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}
