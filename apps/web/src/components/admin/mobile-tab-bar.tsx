"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Camera,
  ChevronRight,
  ClipboardList,
  House,
  Images,
  Inbox,
  Layers,
  LayoutGrid,
  Package,
  Plus,
  ReceiptText,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

// The phone layout's navigation, in place of the desktop sidebar (hidden
// below md). Four tabs plus a raised + that opens "What are you adding?".
// Tabs carry the same data-tour names as the sidebar links, so the product
// tour spotlights them on a phone; More is the tour's "menu" fallback.

type Tab = { href: string; label: string; icon: LucideIcon; tour: string; match: (p: string) => boolean };

const TABS_BEFORE: Tab[] = [
  { href: "/admin", label: "Home", icon: House, tour: "nav:/admin", match: (p) => p === "/admin" },
  {
    href: "/admin/orders",
    label: "Orders",
    icon: ClipboardList,
    tour: "nav:/admin/orders",
    match: (p) => p.startsWith("/admin/orders"),
  },
];

const TABS_AFTER: Tab[] = [
  {
    href: "/admin/products",
    label: "Products",
    icon: Package,
    tour: "nav:/admin/products",
    match: (p) => p.startsWith("/admin/products") || p.startsWith("/admin/gallery"),
  },
  {
    href: "/admin/more",
    label: "More",
    icon: LayoutGrid,
    tour: "menu",
    match: (p) =>
      !p.startsWith("/admin/orders") &&
      !p.startsWith("/admin/products") &&
      !p.startsWith("/admin/gallery") &&
      p !== "/admin",
  },
];

const OM: Role[] = ["OWNER", "MANAGER"];

const CREATE_ITEMS: {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tint: string;
  roles?: Role[];
}[] = [
  {
    href: "/admin/orders/new",
    title: "Record a sale",
    description: "Sold in person, by phone or in DMs",
    icon: ReceiptText,
    tint: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  {
    href: "/admin/products/new",
    title: "Add a product",
    description: "Photos, a price, and it's live",
    icon: Camera,
    tint: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  },
  {
    href: "/admin/gallery",
    title: "Upload photos",
    description: "Save them to your gallery for later",
    icon: Images,
    tint: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    roles: OM,
  },
  {
    href: "/admin/collections/new",
    title: "New collection",
    description: "Group products, or open pre-orders",
    icon: Layers,
    tint: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
    roles: OM,
  },
  {
    href: "/admin/gallery/photo-drop",
    title: "Photo Drop",
    description: "Your team sends photos, no login",
    icon: Inbox,
    tint: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    roles: OM,
  },
];

function TabLink({ tab, active, badge }: { tab: Tab; active: boolean; badge?: number }) {
  return (
    <Link
      href={tab.href}
      data-tour={tab.tour}
      aria-current={active ? "page" : undefined}
      className={cn(
        "press relative flex flex-col items-center justify-center gap-0.5 text-[11px]",
        active ? "font-semibold text-foreground" : "font-medium text-muted-foreground",
      )}
    >
      <tab.icon className="h-6 w-6" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
      {tab.label}
      {badge ? (
        <span
          className="absolute top-1.5 left-1/2 ml-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white ring-2 ring-background"
          aria-label={`${badge} pending`}
        >
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
    </Link>
  );
}

export function MobileTabBar({ role, pendingCount }: { role: Role; pendingCount: number }) {
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);
  const createItems = CREATE_ITEMS.filter((i) => !i.roles || i.roles.includes(role));

  return (
    <>
      <nav
        aria-label="Main"
        className="admin-tabbar fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-[var(--admin-tabbar-h)] grid-cols-5 px-1">
          {TABS_BEFORE.map((tab) => (
            <TabLink
              key={tab.href}
              tab={tab}
              active={tab.match(pathname)}
              badge={tab.href === "/admin/orders" ? pendingCount : undefined}
            />
          ))}
          <div className="flex items-start justify-center">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              aria-label="Add something new"
              className="press -mt-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-black/20"
            >
              <Plus className="h-6 w-6" strokeWidth={2.4} aria-hidden />
            </button>
          </div>
          {TABS_AFTER.map((tab) => (
            <TabLink key={tab.href} tab={tab} active={tab.match(pathname)} />
          ))}
        </div>
      </nav>

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="gap-0 rounded-t-3xl px-2 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
        >
          <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/30" />
          <SheetTitle className="px-3.5 pb-1.5 font-heading text-xl font-extrabold tracking-tight">
            What are you adding?
          </SheetTitle>
          <ul>
            {createItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setCreateOpen(false)}
                  className="press flex min-h-15 items-center gap-3.5 rounded-2xl px-3.5 py-2.5 active:bg-muted"
                >
                  <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", item.tint)}>
                    <item.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{item.title}</span>
                    <span className="block text-[13px] text-muted-foreground">{item.description}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <SheetClose className="press mx-1.5 mt-2 h-12 rounded-2xl bg-muted text-[15px] font-semibold">
            Cancel
          </SheetClose>
        </SheetContent>
      </Sheet>
    </>
  );
}
