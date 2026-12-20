import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getMe } from "@/lib/get-me";
import { requireRole } from "@/lib/require-role";
import { PhotoDropManager } from "@/components/admin/photo-drop-manager";
import { PhotoDropHelp } from "@/components/photo-drop/photo-drop-help";
import { GuideLink } from "@/components/guides/guide-link";
import { ProductsSectionTabs } from "@/components/admin/products-section-tabs";

export const metadata = { title: "Photo drop" };

export default async function AdminPhotoDropPage() {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  requireRole(me.role, ["OWNER", "MANAGER"]);

  return (
    <div>
      <ProductsSectionTabs />
      <Link
        href="/admin/gallery"
        className="mb-2 hidden items-center gap-1 text-sm text-muted-foreground hover:text-foreground md:inline-flex"
      >
        <ChevronLeft className="h-4 w-4" />
        Gallery
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="text-2xl font-semibold">Photo drop</h1>
            <GuideLink slug="photo-drop" />
          </div>
          <p className="text-sm text-muted-foreground">
            Photos your team drops land here first. They only join your gallery or become products when you send them.
          </p>
        </div>
        <PhotoDropHelp audience="admin" />
      </div>
      <div className="mt-7">
        <PhotoDropManager tenantId={me.tenant.id} />
      </div>
    </div>
  );
}
