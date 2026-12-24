import { notFound, redirect } from "next/navigation";
import { getTenantBySlug } from "@/lib/api";
import { isCustomDomainRequest } from "@/lib/request-host";
import { storeHref } from "@/lib/store-href";
import { APP_DOMAIN } from "@/lib/app-domain";

// /privacy on a shop's link or domain — people type it. The shop's own page
// when it has written one (Configure pages → Policies), else Selltns'.
export default async function ShopPrivacyRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug).catch(() => null);
  if (!tenant) notFound();
  if (tenant.policies?.privacy?.trim()) {
    redirect(
      storeHref(slug, await isCustomDomainRequest(), "/policies/privacy"),
    );
  }
  redirect(`https://${APP_DOMAIN}/privacy`);
}
