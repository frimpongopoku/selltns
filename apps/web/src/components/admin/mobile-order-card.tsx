"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, ImageOff, Loader2, MessageCircle } from "lucide-react";
import { StatusBadge } from "@/components/storefront/status-badge";
import { updateOrderStatus } from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import { waLink } from "@/lib/phone";
import type { Order } from "@/lib/types";

// One order as a card, for phones (orders-table.tsx and the dashboard show
// a table from md up instead). Tapping it opens the order's own page, which
// works with the phone's back gesture, rather than the desktop side sheet.

/** The customer's WhatsApp number, if the order has one we can use. */
export function orderWhatsApp(order: Order): string | null {
  if (order.whatsappNumber) return order.whatsappNumber;
  const contact = order.customerContact ?? "";
  if (contact.includes("@")) return null;
  return contact.replace(/\D/g, "").length >= 9 ? contact : null;
}

export function MobileOrderCard({
  order,
  tenantId,
  quickActions = false,
  onUpdated,
}: {
  order: Order;
  tenantId: string;
  /** Show WhatsApp and Confirm on pending orders. */
  quickActions?: boolean;
  onUpdated?: (order: Order) => void;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const first = order.items[0];
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const whatsapp = orderWhatsApp(order);
  const href = `/admin/orders/${order.id}`;

  async function confirm() {
    setConfirming(true);
    try {
      const updated = await updateOrderStatus(
        order.id,
        tenantId,
        "CONFIRMED",
        "Confirmed by admin — ready for payment",
      );
      toast.success("Order confirmed");
      onUpdated?.(updated);
      router.refresh();
    } catch (err) {
      // e.g. not enough stock left — the API says which item.
      toast.error((err as Error).message || "Couldn't confirm this order");
    } finally {
      setConfirming(false);
    }
  }

  return (
    <article className="rounded-2xl border bg-card p-3.5">
      <Link href={href} className="press flex items-start gap-3">
        <span className="relative h-13 w-13 shrink-0">
          <span className="absolute inset-0 overflow-hidden rounded-xl bg-muted">
            {first?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={first.image}
                alt=""
                className="h-full w-full object-cover"
                style={first.imageFocus ? { objectPosition: first.imageFocus } : undefined}
              />
            ) : (
              <ImageOff className="absolute inset-0 m-auto h-4 w-4 text-muted-foreground" aria-hidden />
            )}
          </span>
          {quantity > 1 && (
            <span className="absolute -right-1 -bottom-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-semibold text-background ring-2 ring-card">
              {quantity}
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          {/* A huge total drops to its own line rather than squeezing the name. */}
          <span className="flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="flex min-w-[6rem] flex-1 items-center gap-1.5 font-semibold" title={order.customerName}>
              {!order.seenByAdminAt && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="New" />
              )}
              <span className="truncate">{order.customerName}</span>
            </span>
            <span className="shrink-0 font-heading font-extrabold tabular-nums">{formatMoney(order.total)}</span>
          </span>
          <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
            {order.items.map((item) => item.title).join(", ") || "No items"}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-1.5 [&>span:first-child]:rounded-[13px]">
            <StatusBadge status={order.status} />
            {order.type === "PREORDER" && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                Pre-order
              </span>
            )}
            {order.source === "AFFILIATE" && (
              <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-medium text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                Via affiliate
              </span>
            )}
            <span className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</span>
          </span>
        </span>
      </Link>

      {quickActions && order.status === "PENDING" && (
        <div className={`mt-3 grid gap-2 ${whatsapp ? "grid-cols-2" : "grid-cols-1"}`}>
          {whatsapp && (
            <a
              href={waLink(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="press flex h-11 items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
              WhatsApp
            </a>
          )}
          <button
            type="button"
            onClick={confirm}
            disabled={confirming}
            className="press flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {confirming ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Check className="h-4 w-4" strokeWidth={2.6} aria-hidden />
            )}
            Confirm
          </button>
        </div>
      )}
    </article>
  );
}
