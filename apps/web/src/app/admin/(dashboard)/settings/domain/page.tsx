import { redirect } from "next/navigation";
import { getMe } from "@/lib/get-me";
import { requireRole } from "@/lib/require-role";
import { DomainSettings } from "@/components/admin/domain-settings";
import { GuideLink } from "@/components/guides/guide-link";

export const metadata = { title: "Domain" };

export default async function AdminDomainSettingsPage() {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  requireRole(me.role, ["OWNER"]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h1 className="text-2xl font-semibold">Domain</h1>
        <GuideLink slug="trust" />
      </div>
      <p className="text-sm text-muted-foreground">
        Manage where your storefront lives.
      </p>
      <div className="mt-7">
        <DomainSettings tenant={me.tenant} />
      </div>
    </div>
  );
}
