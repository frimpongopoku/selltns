import { redirect } from "next/navigation";
import { getMe } from "@/lib/get-me";
import { requireRole } from "@/lib/require-role";
import { StoreProfileSettings } from "@/components/admin/store-profile-settings";
import { GuideLink } from "@/components/guides/guide-link";

export const metadata = { title: "Store profile" };

export default async function AdminStoreSettingsPage() {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  requireRole(me.role, ["OWNER"]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h1 className="text-2xl font-semibold">Store profile</h1>
        <GuideLink slug="getting-started" />
      </div>
      <p className="text-sm text-muted-foreground">
        Contact details customers see across checkout, order tracking, and your payment page.
      </p>
      <div className="mt-7">
        <StoreProfileSettings tenant={me.tenant} />
      </div>
    </div>
  );
}
