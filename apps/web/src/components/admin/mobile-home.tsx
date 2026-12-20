"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Camera, ReceiptText, Share2 } from "lucide-react";
import { checklistKey } from "@/components/admin/getting-started";
import { useStoredFlag } from "@/lib/use-stored-flag";

// The top of the dashboard on a phone (hidden from md up): what needs you
// now, and the three things people do most from a phone.

export function MobileHome({
  pendingCount,
  shopUrl,
  shopName,
  userId,
}: {
  pendingCount: number;
  shopUrl: string;
  shopName: string;
  userId: string;
}) {
  const [, setShared] = useStoredFlag(checklistKey(userId, "shared"));

  async function share() {
    // The phone's own share sheet (WhatsApp, Instagram…) where there is one.
    if (navigator.share) {
      try {
        await navigator.share({ title: shopName, url: shopUrl });
        setShared();
      } catch {
        // Closed the share sheet: nothing to do.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shopUrl);
      toast.success("Link copied. Paste it in your bio, status or group chats");
      setShared();
    } catch {
      toast.error("Couldn't copy. Your link is " + shopUrl);
    }
  }

  const action = "press flex min-h-22 flex-col gap-2.5 rounded-2xl border bg-card p-3 text-left";
  const icon = "flex h-9 w-9 items-center justify-center rounded-xl";

  return (
    <div className="mt-5 flex flex-col gap-3 md:hidden">
      {pendingCount > 0 && (
        <Link
          href="/admin/orders"
          className="press block rounded-3xl bg-primary p-4.5 text-primary-foreground"
        >
          <p className="font-heading text-4xl font-extrabold tracking-tight tabular-nums">{pendingCount}</p>
          <p className="mt-0.5 text-base font-semibold">
            {pendingCount === 1 ? "order waiting for you" : "orders waiting for you"}
          </p>
          <p className="mt-1 text-[13px] opacity-75">Confirm them so customers can pay</p>
          <span className="mt-3.5 flex items-center justify-between rounded-xl bg-primary-foreground/12 px-3.5 py-2.5 text-sm font-semibold">
            Review orders
            <ArrowRight className="h-4.5 w-4.5" aria-hidden />
          </span>
        </Link>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        <Link href="/admin/orders/new" className={action}>
          <span className={`${icon} bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300`}>
            <ReceiptText className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-[13px] leading-tight font-semibold">Record a sale</span>
        </Link>
        <Link href="/admin/products/new" className={action}>
          <span className={`${icon} bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300`}>
            <Camera className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-[13px] leading-tight font-semibold">Add a product</span>
        </Link>
        <button type="button" onClick={share} className={action}>
          <span className={`${icon} bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300`}>
            <Share2 className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-[13px] leading-tight font-semibold">Share shop link</span>
        </button>
      </div>
    </div>
  );
}
