import { redirect } from "next/navigation";
import { getPaymentMethods } from "@/lib/api";
import { getMe } from "@/lib/get-me";
import { requireRole } from "@/lib/require-role";
import { PaymentMethodsManager } from "@/components/admin/payment-methods-manager";
import { PaymentPageLinkCard } from "@/components/admin/payment-page-link-card";
import { GuideLink } from "@/components/guides/guide-link";

export const metadata = { title: "Payment methods" };

export default async function AdminPaymentsPage() {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  requireRole(me.role, ["OWNER", "MANAGER"]);
  const methods = await getPaymentMethods(me.tenant.id);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h1 className="text-2xl font-semibold">Payment methods</h1>
        <GuideLink slug="payments" />
      </div>
      <div className="mt-7">
        <PaymentPageLinkCard slug={me.tenant.slug} />
      </div>
      <div className="mt-7">
        <PaymentMethodsManager tenantId={me.tenant.id} methods={methods} />
      </div>
    </div>
  );
}
