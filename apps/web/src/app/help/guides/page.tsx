import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Clock, PlayCircle } from "lucide-react";
import { GUIDES, GUIDE_AUDIENCES, audienceOf } from "@/lib/guides";
import { GuidesHeader } from "@/components/guides/guides-header";
import { GuideIcon } from "@/components/guides/guide-icon";
import { GuideScene } from "@/components/guides/scenes";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4310";

export const metadata: Metadata = {
  title: "Guides: how to use Selltns",
  description:
    "Step-by-step guides with animated walkthroughs for setting up your shop, adding products, taking orders and getting paid on Selltns.",
  alternates: { canonical: `${SITE_URL}/help/guides` },
};

export default function GuidesIndexPage() {
  const start = GUIDES.find((g) => g.slug === "getting-started")!;
  return (
    <div className="min-h-screen">
      <GuidesHeader />
      <main className="mx-auto max-w-6xl px-4 pt-12 pb-24 sm:px-6 sm:pt-16">
        <p className="text-sm font-medium text-muted-foreground">Guides</p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-balance sm:text-4xl">Learn the ropes</h1>
        <p className="mt-3 max-w-xl text-pretty text-muted-foreground">
          Short, step-by-step guides for everything you can do on Selltns. Each one shows you
          exactly where to tap.
        </p>
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Guides for">
          {GUIDE_AUDIENCES.map((a) => (
            <a
              key={a.id}
              href={`#${a.id}`}
              className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted"
            >
              {a.label}
            </a>
          ))}
          <Link href="/help" className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted">
            Common questions
          </Link>
        </nav>

        <Link
          href={`/help/guides/${start.slug}`}
          className="group mt-10 grid overflow-hidden rounded-3xl border bg-card transition-colors hover:border-foreground/20 md:grid-cols-2"
        >
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
              <PlayCircle className="size-3.5" />
              New here? Start with this
            </span>
            <h2 className="mt-4 font-heading text-2xl font-semibold">{start.title}</h2>
            <p className="mt-2 text-pretty text-muted-foreground">{start.summary}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium">
              Start the guide
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>
          <div className="border-t bg-muted/30 p-4 sm:p-6 md:border-t-0 md:border-l">
            <GuideScene slug={start.slug} step={2} />
          </div>
        </Link>

        {GUIDE_AUDIENCES.map((audience) => (
          <div key={audience.id} id={audience.id} className="scroll-mt-20">
            <h2 className="mt-16 font-heading text-2xl font-semibold">{audience.label}</h2>
            {audience.id === "customer" && (
              <p className="mt-2 max-w-xl text-pretty text-muted-foreground">
                Buying from a shop on Selltns? Here&apos;s how ordering, paying and tracking work.
              </p>
            )}
            {audience.categories.map((category) => {
              const guides = GUIDES.filter(
                (g) => audienceOf(g) === audience.id && g.category === category && g.slug !== start.slug,
              );
              if (!guides.length) return null;
              return (
                <section key={category} className="mt-8">
                  <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">{category}</h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {guides.map((g) => (
                      <Link
                        key={g.slug}
                        href={`/help/guides/${g.slug}`}
                        className="group flex gap-4 rounded-2xl border p-5 transition-colors hover:border-foreground/20 hover:bg-muted/30 active:scale-[0.99]"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                          <GuideIcon slug={g.slug} className="size-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-medium text-pretty">{g.title}</span>
                          <span className="mt-1 block text-sm text-pretty text-muted-foreground">{g.summary}</span>
                          <span className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                            {g.video ? <PlayCircle className="size-3" /> : <Clock className="size-3" />}
                            {g.video ? "Video · " : ""}
                            {g.minutes} min · {g.steps.length} steps
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ))}

        <section className="mt-16 flex flex-col items-start justify-between gap-4 rounded-2xl border bg-muted/30 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium">Can&apos;t find what you need?</p>
            <p className="text-sm text-muted-foreground">Message us and we&apos;ll help you out.</p>
          </div>
          <Link href="/help" className="rounded-lg border bg-background px-4 py-2 text-sm font-medium hover:bg-muted">
            Contact support
          </Link>
        </section>
      </main>
    </div>
  );
}
