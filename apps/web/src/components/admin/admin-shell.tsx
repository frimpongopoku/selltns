"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, ExternalLink, LogOut, Store, LifeBuoy, BookOpen, Compass } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AdminNavLinks } from "./admin-nav-links";
import { SpaceSwitcher } from "./space-switcher";
import { signOut } from "@/lib/auth-actions";
import { BUILD_LABEL } from "@/lib/build-info";
import type { Space, Tenant, TeamMember } from "@/lib/types";
import { APP_DOMAIN } from "@/lib/app-domain";
import { TourProvider, useTour } from "./tour/product-tour";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function BrandBlock({ tenant, spaces }: { tenant: Tenant; spaces: Space[] }) {
  return (
    <div className="flex items-center justify-between gap-2 px-1">
      <SpaceSwitcher tenant={tenant} spaces={spaces} />
      <ThemeToggle className="shrink-0 hover:bg-accent" />
    </div>
  );
}

function StorefrontLink({ tenant }: { tenant: Tenant }) {
  const isLiveOnCustomDomain = !!(tenant.customDomain && tenant.domainVerified);
  const href = isLiveOnCustomDomain ? `https://${tenant.customDomain}` : `/${tenant.slug}`;
  const displayUrl = isLiveOnCustomDomain ? tenant.customDomain : `${APP_DOMAIN}/${tenant.slug}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-tour="storefront"
      className="group flex items-center gap-3 rounded-lg border bg-muted/30 p-3 transition-colors hover:border-primary/40 hover:bg-accent"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Store className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">Visit storefront</span>
        <span className="block truncate text-xs text-muted-foreground">{displayUrl}</span>
        {isLiveOnCustomDomain && (
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Custom domain
          </span>
        )}
      </span>
      <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
    </a>
  );
}

function HelpLinks({ onNavigate }: { onNavigate?: () => void }) {
  const tour = useTour();
  const item =
    "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground";
  return (
    <div data-tour="help" className="-my-2 flex flex-col">
      <Link href="/help/guides" target="_blank" className={item}>
        <BookOpen className="h-3.5 w-3.5" />
        Guides
      </Link>
      <button
        type="button"
        className={`${item} text-left`}
        onClick={() => {
          onNavigate?.();
          tour?.start();
        }}
      >
        <Compass className="h-3.5 w-3.5" />
        Take the tour
      </button>
      <Link href="/help" target="_blank" className={item}>
        <LifeBuoy className="h-3.5 w-3.5" />
        Help & support
      </Link>
    </div>
  );
}

function BiibisoftCredit() {
  return (
    <p className="px-1 text-center text-[11px] text-muted-foreground/70">
      Built by the{" "}
      <a
        href="https://biibisoft.com"
        target="_blank"
        rel="noreferrer"
        className="underline decoration-dotted underline-offset-2 transition-colors hover:text-foreground"
      >
        Biibisoft Team
      </a>
      <span className="block opacity-70">{BUILD_LABEL}</span>
    </p>
  );
}

function UserBlock({ user }: { user: TeamMember }) {
  const router = useRouter();

  async function handleLogout() {
    await signOut();
    router.push("/admin/login");
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border p-3.5 transition-colors hover:bg-accent/50">
      <Avatar>
        <AvatarFallback>{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground capitalize">
          {user.role.toLowerCase()}
        </p>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        title="Log out"
        className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AdminShell({
  tenant,
  spaces,
  user,
  children,
}: {
  tenant: Tenant;
  spaces: Space[];
  user: TeamMember;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <TourProvider role={user.role} userId={user.id} shopName={tenant.name}>
    <div className="flex min-h-screen">
      {/* Desktop sidebar — pinned to the viewport height so the nav list
          scrolls internally and the sign-out/footer block at the bottom
          never needs a page-level scroll to reach. */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r bg-background p-5 md:flex">
        <BrandBlock tenant={tenant} spaces={spaces} />
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
          <AdminNavLinks role={user.role} />
        </div>
        <StorefrontLink tenant={tenant} />
        <HelpLinks />
        <UserBlock user={user} />
        <BiibisoftCredit />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile topbar */}
        <header className="flex items-center justify-between border-b bg-background px-4 py-3 md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" data-tour="menu" aria-label="Open menu" />}>
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="flex w-72 flex-col gap-6 p-5">
              <SheetTitle className="sr-only">Admin navigation</SheetTitle>
              <BrandBlock tenant={tenant} spaces={spaces} />
              <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
                <AdminNavLinks role={user.role} onNavigate={() => setOpen(false)} />
              </div>
              <StorefrontLink tenant={tenant} />
              <HelpLinks onNavigate={() => setOpen(false)} />
              <UserBlock user={user} />
              <BiibisoftCredit />
            </SheetContent>
          </Sheet>
          <p className="text-sm font-medium">{tenant.name}</p>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{initials(user.name)}</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-5 sm:p-7 lg:p-10">
          {children}
        </main>
      </div>
    </div>
    </TourProvider>
  );
}
