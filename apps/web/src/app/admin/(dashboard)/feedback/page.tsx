import { redirect } from "next/navigation";
import { getMe } from "@/lib/get-me";
import { SupportContactForm } from "@/components/help/support-contact-form";
import { GuideLink } from "@/components/guides/guide-link";

export const metadata = { title: "Report a problem" };

// Shop owners' way in to the Selltns support inbox: the help form, with
// their name, email and shop filled in so a report is one message away.
export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  const { kind } = await searchParams;
  const defaultKind = kind === "suggestion" || kind === "question" ? kind : "bug";

  return (
    <div className="max-w-2xl">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h1 className="text-2xl font-semibold">Report a problem or share an idea</h1>
        <GuideLink slug="report-a-problem" />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        It comes straight to the Selltns team. We&apos;ll email you when it&apos;s fixed or built.
      </p>
      <div className="mt-6">
        <SupportContactForm
          key={defaultKind}
          tenantId={me.tenant.id}
          defaultKind={defaultKind}
          defaultName={me.user.name}
          defaultEmail={me.user.email}
        />
      </div>
    </div>
  );
}
