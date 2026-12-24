import Link from "next/link";
import { notFound } from "next/navigation";
import { SupportTicketList } from "@/components/superadmin/support-ticket-list";
import { SupportTicketView } from "@/components/superadmin/support-ticket-view";
import { SupportContactForm } from "@/components/help/support-contact-form";
import {
  DEMO,
  DEMO_COUNTS,
  DEMO_DETAIL,
  EMPTY_COUNTS,
  HUGE,
  ONE_COUNTS,
  WORST,
  WORST_COUNTS,
  WORST_DETAIL,
  WORST_USER,
} from "./fixtures";

// Dev-only worst-case harness for the Support screens (break-ui). Never in
// production. ?view=list|detail|form  &data=demo|worst|empty|one|huge
export const metadata = { title: "Break: support" };

const DATA = ["demo", "worst", "empty", "one", "huge"] as const;
const VIEWS = ["list", "detail", "form"] as const;

export default async function BreakSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; data?: string; rtl?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const p = await searchParams;
  const view = (VIEWS as readonly string[]).includes(p.view ?? "") ? p.view! : "list";
  const data = (DATA as readonly string[]).includes(p.data ?? "") ? p.data! : "demo";
  const worst = data !== "demo";

  let content: React.ReactNode;
  if (view === "list") {
    const tickets = { demo: DEMO, worst: WORST, empty: [], one: [WORST[1]], huge: HUGE }[data as (typeof DATA)[number]];
    const counts = { demo: DEMO_COUNTS, worst: WORST_COUNTS, empty: EMPTY_COUNTS, one: ONE_COUNTS, huge: WORST_COUNTS }[data as (typeof DATA)[number]];
    content = (
      <div className="dark superadmin-scope min-h-screen bg-background p-5 text-foreground sm:p-7 lg:p-10">
        <SupportTicketList tickets={tickets} counts={counts} status="all" kind="all" />
      </div>
    );
  } else if (view === "detail") {
    content = (
      <div className="dark superadmin-scope min-h-screen bg-background p-5 text-foreground sm:p-7 lg:p-10">
        <SupportTicketView ticket={worst ? WORST_DETAIL : DEMO_DETAIL} />
      </div>
    );
  } else {
    // Mimics the admin shell: a 256px sidebar from md up, content beside it.
    content = (
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r md:block" />
        <main className="min-w-0 flex-1 p-5 sm:p-7 lg:p-10">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold">Report a problem or share an idea</h1>
            <div className="mt-6">
              <SupportContactForm
                key={data}
                defaultKind="bug"
                defaultName={worst ? WORST_USER.name : "Ama Owusu"}
                defaultEmail={worst ? WORST_USER.email : "ama@gmail.com"}
              />
            </div>
          </div>
        </main>
      </div>
    );
  }

  const seg = (on: boolean) =>
    `rounded-full px-3 py-1 ${on ? "bg-white text-black shadow-sm" : "text-neutral-600"}`;
  return (
    <div dir={p.rtl ? "rtl" : undefined}>
      {content}
      <div className="h-24" />
      <nav
        dir="ltr"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-wrap justify-center gap-2 font-sans text-xs"
      >
        <span className="flex rounded-full bg-neutral-200 p-1">
          {VIEWS.map((v) => (
            <Link key={v} href={`?view=${v}&data=${data}`} className={seg(v === view)}>{v}</Link>
          ))}
        </span>
        <span className="flex rounded-full bg-neutral-200 p-1">
          {DATA.map((d) => (
            <Link key={d} href={`?view=${view}&data=${d}`} className={seg(d === data)}>
              {d === "demo" ? "Demo data" : d === "worst" ? "Worst case" : d[0].toUpperCase() + d.slice(1)}
            </Link>
          ))}
        </span>
      </nav>
    </div>
  );
}
