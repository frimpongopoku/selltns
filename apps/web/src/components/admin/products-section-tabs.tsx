"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// On a phone, Products, Gallery and Photo Drop share the Products tab, so
// this switches between them (hidden from md up, where each has its own
// sidebar link). Only for owners and managers: staff can't open the gallery.

const SECTIONS = [
  { href: "/admin/products", label: "Products" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/gallery/photo-drop", label: "Photo Drop" },
];

export function ProductsSectionTabs() {
  const pathname = usePathname();
  // The longest matching href wins, so Photo Drop isn't also "Gallery".
  const active = SECTIONS.filter((s) => pathname.startsWith(s.href)).sort(
    (a, b) => b.href.length - a.href.length,
  )[0]?.href;

  return (
    <nav aria-label="Products sections" className="mb-5 grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1 md:hidden">
      {SECTIONS.map((section) => {
        const isActive = section.href === active;
        return (
          <Link
            key={section.href}
            href={section.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "press flex h-9 items-center justify-center rounded-xl text-sm font-semibold",
              isActive ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            {section.label}
          </Link>
        );
      })}
    </nav>
  );
}
