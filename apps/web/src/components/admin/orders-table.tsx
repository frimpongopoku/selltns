"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/storefront/status-badge";
import { OrderDetailContent } from "@/components/admin/order-detail-content";
import { MobileOrderCard } from "@/components/admin/mobile-order-card";
import { formatMoney, formatDate } from "@/lib/format";
import type { Order, OrderStatus, Tenant } from "@/lib/types";

const TABS: { value: OrderStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "MODIFIED", label: "Modified" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function OrdersTable({
  tenant,
  orders: initialOrders,
}: {
  tenant: Tenant;
  orders: Order[];
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [tab, setTab] = useState<OrderStatus | "ALL">("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filtered = tab === "ALL" ? orders : orders.filter((o) => o.status === tab);
  const selected = orders.find((o) => o.id === selectedId) ?? null;

  function handleUpdated(updated: Order) {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  }

  const countFor = (value: OrderStatus | "ALL") =>
    value === "ALL" ? orders.length : orders.filter((o) => o.status === value).length;

  return (
    <>
      {/* Phone: swipeable status chips and order cards. */}
      <div className="md:hidden">
        <div
          role="tablist"
          aria-label="Filter by status"
          className="chip-row -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7"
        >
          {TABS.map((t) => {
            const active = tab === t.value;
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.value)}
                className={`press flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold ${
                  active ? "border-foreground bg-foreground text-background" : "bg-card"
                }`}
              >
                {t.label}
                <span className="text-xs opacity-70">{countFor(t.value)}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-col gap-2.5">
          {filtered.map((order) => (
            <MobileOrderCard
              key={order.id}
              order={order}
              tenantId={tenant.id}
              quickActions
              onUpdated={handleUpdated}
            />
          ))}
          {filtered.length === 0 && (
            <p className="py-12 text-center text-sm text-muted-foreground">No orders in this status.</p>
          )}
        </div>
      </div>

      <Tabs value={tab} className="hidden md:flex" onValueChange={(v) => setTab(v as OrderStatus | "ALL")}>
        <TabsList className="h-auto flex-wrap gap-y-1.5 group-data-horizontal/tabs:h-auto">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={tab}>
          <Card className="mt-4 p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((order, i) => (
                    <TableRow
                      key={order.id}
                      onClick={() => setSelectedId(order.id)}
                      style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}
                      className="animate-in fade-in-0 fill-mode-both cursor-pointer duration-300"
                    >
                      <TableCell className="font-medium">
                        <span className="inline-flex items-center gap-2">
                          {!order.seenByAdminAt && (
                            <span
                              title="New — not yet opened"
                              className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-primary text-primary"
                            />
                          )}
                          {order.customerName}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{order.customerContact}</TableCell>
                      <TableCell className="text-muted-foreground">{order.items.length}</TableCell>
                      <TableCell>{formatMoney(order.total)}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5">
                          <StatusBadge status={order.status} />
                          {order.type === "PREORDER" && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              Pre-order
                            </span>
                          )}
                          {order.source === "AFFILIATE" && (
                            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                              Via affiliate
                            </span>
                          )}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                        No orders in this status.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent
          side="right"
          className="w-full gap-0 overflow-y-auto p-6 data-[side=right]:sm:max-w-lg"
        >
          <SheetTitle className="sr-only">Order details</SheetTitle>
          {selected && (
            <OrderDetailContent
              key={selected.id}
              tenant={tenant}
              order={selected}
              showOpenFullPage
              onUpdated={handleUpdated}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
