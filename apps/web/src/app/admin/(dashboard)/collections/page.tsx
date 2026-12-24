import { redirect } from "next/navigation";
import { getMe } from "@/lib/get-me";
import { requireRole } from "@/lib/require-role";
import { CollectionQuickCreateDialog } from "@/components/admin/collection-quick-create-dialog";
import { CollectionHomeOrderDialog } from "@/components/admin/collection-home-order-dialog";
import { CollectionsExplorer } from "@/components/admin/collections-explorer";
import { GuideLink } from "@/components/guides/guide-link";

export const metadata = { title: "Collections" };

export default async function AdminCollectionsPage() {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  requireRole(me.role, ["OWNER", "MANAGER"]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="text-2xl font-semibold">Collections</h1>
            <GuideLink slug="collections" />
          </div>
          <p className="text-sm text-muted-foreground">
            Curated sets of products — each can have its own theme and SEO.
          </p>
        </div>
        <div className="flex gap-2">
          <CollectionHomeOrderDialog tenantId={me.tenant.id} />
          <CollectionQuickCreateDialog tenantId={me.tenant.id} />
        </div>
      </div>

      <CollectionsExplorer tenantId={me.tenant.id} tenant={me.tenant} />
    </div>
  );
}
