import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardList, Package, Wallet, TrendingUp, ShieldCheck, ArrowRight } from "lucide-react";
import { getPaymentMethods, getProducts } from "@/lib/api";
import { getCanonicalUrl } from "@/lib/canonical";
import { GettingStarted, type ChecklistItem } from "@/components/admin/getting-started";
import { GuideLink } from "@/components/guides/guide-link";
import { getOrders } from "@/lib/api-server";
import { getMe } from "@/lib/get-me";
import { StatCard } from "@/components/admin/stat-card";
import { MobileHome } from "@/components/admin/mobile-home";
import { MobileOrderCard } from "@/components/admin/mobile-order-card";
import { StatusBadge } from "@/components/storefront/status-badge";
import { formatMoney, formatDate } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// An absolute title, not a plain string relying on the parent layout's
// template — for this specific route (the (dashboard) route group's own
// index page), that template merge doesn't reliably apply even though the
// layout's generateMetadata does run (confirmed: every other admin page
// under (dashboard) picks up the tenant-name template correctly, only this
// one index route doesn't), so setting it explicitly here sidesteps the
// issue entirely rather than depending on it.
export async function generateMetadata() {
  const me = await getMe();
  const tenantName = me?.tenant.name ?? "Selltns";
  return { title: { absolute: `Dashboard · ${tenantName} · Admin` } };
}

export default async function AdminDashboardPage() {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  const canSetUp = me.role === "OWNER" || me.role === "MANAGER";
  const [orders, products, paymentMethods] = await Promise.all([
    getOrders(me.tenant.id),
    getProducts(me.tenant.id),
    canSetUp ? getPaymentMethods(me.tenant.id).catch(() => []) : Promise.resolve([]),
  ]);

  const tenant = me.tenant;
  const checklist: ChecklistItem[] = [
    ...(me.role === "OWNER"
      ? [
          {
            id: "profile",
            title: "Add your logo and contact number",
            description: "Customers see them at checkout and on their order page.",
            done: !!tenant.logoUrl && !!(tenant.phoneNumber || tenant.whatsappNumber),
            href: "/admin/settings/store",
            guide: "getting-started",
          },
        ]
      : []),
    {
      id: "payments",
      title: "Add a way to get paid",
      description: "Mobile Money or bank details, shown once you confirm an order.",
      done: paymentMethods.length > 0,
      href: "/admin/payments",
      guide: "payments",
    },
    {
      id: "products",
      title: "Add your first product",
      description: "Photos, a name and a price is all it takes.",
      done: products.length > 0,
      href: "/admin/products/new",
      guide: "add-products",
    },
    {
      id: "share",
      title: "Share your shop link",
      description: "Put it in your bio, WhatsApp status and group chats.",
      done: false,
      guide: "share",
    },
    {
      id: "order",
      title: "Get your first order",
      description: "Order requests show up in Orders. Confirm one to unlock payment.",
      done: orders.length > 0,
      href: "/admin/orders",
      guide: "orders",
    },
  ];

  const pending = orders.filter((o) => o.status === "PENDING").length;
  const confirmed = orders.filter((o) => ["CONFIRMED", "MODIFIED"].includes(o.status)).length;
  const completedTotal = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((sum, o) => sum + o.total, 0);
  const activeProducts = products.filter((p) => p.isActive).length;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening with your store.
          </p>
        </div>
        <GuideLink slug="getting-started" label="Guides" />
      </div>

      <MobileHome
        pendingCount={pending}
        shopUrl={getCanonicalUrl(tenant)}
        shopName={tenant.name}
        userId={me.user.id}
      />

      {canSetUp && (
        <GettingStarted items={checklist} userId={me.user.id} shopUrl={getCanonicalUrl(tenant)} />
      )}

      {me.role === "OWNER" && me.tenant.verificationStatus === "NONE" && (
        <Link
          href="/admin/verification"
          className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 transition-colors hover:bg-emerald-500/10"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-medium">Get verified</p>
              <p className="text-sm text-muted-foreground">
                Build customer trust with a Verified badge on your storefront.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>
      )}

      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {[
          {
            label: "Pending order requests",
            value: String(pending),
            icon: <ClipboardList className="h-5 w-5" />,
            hint: "Need review",
          },
          {
            label: "Confirmed / awaiting payment",
            value: String(confirmed),
            icon: <Wallet className="h-5 w-5" />,
          },
          {
            label: "Completed revenue",
            value: formatMoney(completedTotal),
            icon: <TrendingUp className="h-5 w-5" />,
          },
          {
            label: "Active products",
            value: String(activeProducts),
            icon: <Package className="h-5 w-5" />,
            hint: `${products.length} total`,
          },
        ].map((stat, i) => (
          <div
            key={stat.label}
            style={{ animationDelay: `${i * 60}ms` }}
            className="animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both duration-300"
          >
            <StatCard {...stat} />
          </div>
        ))}
      </div>

      {/* Phone: the latest orders as cards. */}
      <section className="mt-7 md:hidden">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Latest orders</h2>
          <Link href="/admin/orders" className="py-2 text-sm font-medium text-muted-foreground">
            See all
          </Link>
        </div>
        <div className="mt-1.5 flex flex-col gap-2.5">
          {orders.slice(0, 5).map((order) => (
            <MobileOrderCard key={order.id} order={order} tenantId={tenant.id} />
          ))}
          {orders.length === 0 && (
            <p className="rounded-2xl border bg-card py-10 text-center text-sm text-muted-foreground">
              No order requests yet.
            </p>
          )}
        </div>
      </section>

      <Card className="mt-9 hidden p-0 md:flex">
        <div className="flex items-center justify-between border-b p-5">
          <h2 className="font-medium">Recent order requests</h2>
          <Link href="/admin/orders" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.slice(0, 5).map((order, i) => (
                <TableRow
                  key={order.id}
                  style={{ animationDelay: `${i * 50}ms` }}
                  className="animate-in fade-in-0 fill-mode-both cursor-pointer duration-300"
                >
                  <TableCell>
                    <Link href={`/admin/orders/${order.id}`} className="hover:underline">
                      {order.customerName}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.items.length} item{order.items.length > 1 ? "s" : ""}
                  </TableCell>
                  <TableCell>{formatMoney(order.total)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    No order requests yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
