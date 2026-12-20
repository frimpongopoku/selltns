import type { Viewport } from "next";
import { redirect } from "next/navigation";
import * as Sentry from "@sentry/nextjs";
import { getMe } from "@/lib/get-me";
import { getPendingOrderCount } from "@/lib/api-server";
import { AdminShell } from "@/components/admin/admin-shell";
import { SentryUserContext } from "@/components/sentry-context";
import { PostHogIdentify } from "@/components/analytics/posthog-identify";
import type { TeamMember } from "@/lib/types";

// Overrides app/admin/layout.tsx's plain "%s · Selltns Admin" template with
// one that names the actual store — without this, a vendor working across
// multiple shops (see space-switcher.tsx) sees identical-looking browser
// tabs for every one of them. getMe() is React-cache()'d, so this doesn't
// cost a second fetch beyond the one the layout below already makes.
export async function generateMetadata() {
  const me = await getMe();
  const tenantName = me?.tenant.name ?? "Selltns";
  return {
    title: { template: `%s · ${tenantName} · Admin`, default: `${tenantName} · Admin` },
  };
}

// Phone layout: draw under the notch and home indicator (the top bar and tab
// bar pad themselves with env(safe-area-inset-*)), and let the keyboard
// shrink the page on Android so the pinned action bars stay above it.
// Zoom stays enabled.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = await getMe();
  if (!me) {
    redirect("/admin/login");
  }
  const pendingCount = await getPendingOrderCount();

  Sentry.setUser({ id: me.user.id, email: me.user.email });
  Sentry.setTag("tenantId", me.tenant.id);
  Sentry.setTag("role", me.role);

  const currentUser: TeamMember = {
    id: me.user.id,
    tenantId: me.tenant.id,
    name: me.user.name,
    email: me.user.email,
    role: me.role,
    invitedAt: me.tenant.createdAt,
    acceptedAt: me.tenant.createdAt,
  };

  return (
    <AdminShell tenant={me.tenant} spaces={me.spaces} user={currentUser} pendingCount={pendingCount}>
      <SentryUserContext
        userId={me.user.id}
        email={me.user.email}
        tenantId={me.tenant.id}
        tenantSlug={me.tenant.slug}
        role={me.role}
      />
      <PostHogIdentify
        userId={me.user.id}
        email={me.user.email}
        tenantId={me.tenant.id}
        tenantSlug={me.tenant.slug}
        role={me.role}
      />
      {me.tenant.suspended && (
        <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <p className="font-medium text-destructive">Your store is suspended</p>
          <p className="mt-1 text-muted-foreground">
            {me.tenant.suspendedReason ??
              "Your storefront isn't visible to customers right now."}{" "}
            Contact support if you think this is a mistake.
          </p>
        </div>
      )}
      {children}
    </AdminShell>
  );
}
