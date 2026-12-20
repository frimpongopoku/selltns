import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getOrder } from "@/lib/api-server";
import { getMe } from "@/lib/get-me";
import { OrderDetailContent } from "@/components/admin/order-detail-content";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const me = await getMe();
  if (!me) redirect("/admin/login");
  const order = await getOrder(id, me.tenant.id).catch(() => null);
  if (!order) notFound();

  return (
    <div className="max-w-2xl animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
      <Link
        href="/admin/orders"
        className="-mt-2 -ml-2 mb-2 inline-flex h-11 items-center gap-0.5 pr-3 text-[15px] font-semibold md:hidden"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden />
        Orders
      </Link>
      <OrderDetailContent tenant={me.tenant} order={order} />
    </div>
  );
}
