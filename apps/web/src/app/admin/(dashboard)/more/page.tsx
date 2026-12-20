import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getMe } from "@/lib/get-me";
import { MORE_GROUPS, NAV_ITEMS, SETTINGS_NAV_ITEMS } from "@/components/admin/nav-items";
import { BiibisoftCredit, HelpLinks, StorefrontLink, UserBlock } from "@/components/admin/admin-shell";
import { cn } from "@/lib/utils";
import type { Role, TeamMember } from "@/lib/types";

export const metadata = { title: "More" };

// The phone layout's home for everything that isn't a tab (Home, Orders,
// Products): the sidebar's links, grouped, plus the storefront card, help
// and sign-out. Reachable on desktop too, but only linked from the phone's
// tab bar.

const TINTS: Record<string, string> = {
  "/admin/gallery": "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  "/admin/preorders": "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  "/admin/collections": "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
  "/admin/resell": "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  "/admin/payments": "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  "/admin/configure": "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  "/admin/settings/store": "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  "/admin/settings/theme": "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
  "/admin/settings/team": "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  "/admin/affiliates": "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  "/admin/verification": "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
};
const DEFAULT_TINT = "bg-muted text-foreground";

const ALL_ITEMS = [...NAV_ITEMS, ...SETTINGS_NAV_ITEMS];

function visibleTo(item: (typeof ALL_ITEMS)[number], role: Role) {
  return !("roles" in item) || !item.roles || (item.roles as readonly Role[]).includes(role);
}

export default async function AdminMorePage() {
  const me = await getMe();
  if (!me) redirect("/admin/login");

  const user: TeamMember = {
    id: me.user.id,
    tenantId: me.tenant.id,
    name: me.user.name,
    email: me.user.email,
    role: me.role,
    invitedAt: me.tenant.createdAt,
    acceptedAt: me.tenant.createdAt,
  };

  const groups = MORE_GROUPS.map((group) => ({
    title: group.title,
    items: group.hrefs
      .map((href) => ALL_ITEMS.find((item) => item.href === href))
      .filter((item): item is (typeof ALL_ITEMS)[number] => !!item && visibleTo(item, me.role)),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight">More</h1>

      <StorefrontLink tenant={me.tenant} />

      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="mb-1.5 px-1.5 text-[13px] font-semibold text-muted-foreground">{group.title}</h2>
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
            {group.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-[52px] items-center gap-3 px-3.5 py-2 transition-colors active:bg-muted"
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      TINTS[item.href] ?? DEFAULT_TINT,
                    )}
                  >
                    <item.icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="flex-1 text-[15px] font-medium">{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section>
        <h2 className="mb-1.5 px-1.5 text-[13px] font-semibold text-muted-foreground">Help</h2>
        <div className="rounded-2xl border bg-card px-1 py-3 [&_a]:min-h-11 [&_a]:text-sm [&_button]:min-h-11 [&_button]:text-sm">
          <HelpLinks />
        </div>
      </section>

      <UserBlock user={user} />
      <BiibisoftCredit />
    </div>
  );
}
