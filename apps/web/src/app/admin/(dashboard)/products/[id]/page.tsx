import { notFound, redirect } from "next/navigation";
import { getProduct } from "@/lib/api";
import { getMe } from "@/lib/get-me";
import { shareDomain } from "@/lib/share-text";
import { ProductForm } from "@/components/admin/product-form";
import { ProductFlyerManager } from "@/components/admin/product-flyer-manager";
import { AffiliateVisibilityManager } from "@/components/admin/affiliate-visibility-manager";

import { productName } from "@/lib/product-name";
export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const me = await getMe();
  if (!me) redirect("/admin/login");
  const product = await getProduct(id, me.tenant.id).catch(() => null);
  if (!product) notFound();

  return (
    <div>
      <h1 className="text-2xl font-semibold">{productName(product)}</h1>
      <p className="text-sm text-muted-foreground">Edit product details.</p>
      <div className="mt-7">
        <ProductForm
          tenantId={me.tenant.id}
          product={product}
          shopName={me.tenant.name}
          shareDomain={shareDomain(me.tenant)}
        />
      </div>

      <div className="mt-12 max-w-3xl border-t pt-8">
        <h2 className="text-lg font-semibold">Affiliate visibility</h2>
        <p className="text-sm text-muted-foreground">
          Control which affiliates, if any, can resell this product.
        </p>
        <div className="mt-5">
          <AffiliateVisibilityManager tenantId={me.tenant.id} productId={product.id} />
        </div>
      </div>

      <div className="mt-12 max-w-3xl border-t pt-8">
        <h2 className="text-lg font-semibold">Share flyer</h2>
        <p className="text-sm text-muted-foreground">
          A branded, downloadable flyer for this product — photo, price, and a QR code back to
          its page. Great for WhatsApp and social.
        </p>
        <div className="mt-5">
          <ProductFlyerManager tenant={me.tenant} product={product} />
        </div>
      </div>
    </div>
  );
}
