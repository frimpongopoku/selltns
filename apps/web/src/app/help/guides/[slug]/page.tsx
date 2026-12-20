import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, Lightbulb, UserRound } from "lucide-react";
import { GUIDES, audienceOf, getGuide, type Guide } from "@/lib/guides";
import { faqsForGuide } from "@/lib/faqs";
import { FaqList } from "@/components/help/faq-list";
import { GuidesHeader } from "@/components/guides/guides-header";
import { GuideSteps } from "@/components/guides/guide-steps";
import { GuideIcon } from "@/components/guides/guide-icon";
import type { Role } from "@/lib/types";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4310";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} · Selltns guides`,
    description: guide.summary,
    alternates: { canonical: `${SITE_URL}/help/guides/${guide.slug}` },
  };
}

function whoCanDoThis(guide: Guide) {
  if (audienceOf(guide) === "customer") return "For customers";
  const roles: Role[] | undefined = guide.roles;
  if (!roles) return "Everyone on your team";
  if (roles.length === 1 && roles[0] === "OWNER") return "Shop owners";
  if (roles.includes("MANAGER") && !roles.includes("STAFF")) return "Owners and managers";
  return "Everyone on your team";
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  // Previous and next stay within the same audience.
  const siblings = GUIDES.filter((g) => audienceOf(g) === audienceOf(guide));
  const index = siblings.indexOf(guide);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];
  const faqs = faqsForGuide(guide.slug);

  return (
    <div className="min-h-screen">
      <GuidesHeader />
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6 sm:pt-12">
        <Link
          href="/help/guides"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All guides
        </Link>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="flex size-11 items-center justify-center rounded-xl bg-muted">
              <GuideIcon slug={guide.slug} className="size-5" />
            </span>
            <p className="mt-4 text-sm font-medium text-muted-foreground">{guide.category}</p>
            <h1 className="mt-1 font-heading text-3xl font-semibold text-balance sm:text-4xl">{guide.title}</h1>
            <p className="mt-3 text-pretty text-muted-foreground">{guide.summary}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" />
                {guide.minutes} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-4" />
                {whoCanDoThis(guide)}
              </span>
            </div>
          </div>
          {guide.adminHref && (
            <Link
              href={guide.adminHref}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-transform active:scale-[0.97] sm:self-auto"
            >
              {guide.adminLabel ?? "Open in your shop"}
              <ExternalLink className="size-4" />
            </Link>
          )}
        </div>

        {guide.video && (
          <video
            className="mt-10 aspect-video w-full rounded-2xl border bg-muted"
            src={guide.video.src}
            poster={guide.video.poster}
            controls
            playsInline
            preload="none"
          />
        )}

        <div className="mt-10">
          <GuideSteps slug={guide.slug} steps={guide.steps} />
        </div>

        {guide.tips && (
          <section className="mt-10 max-w-2xl rounded-2xl border bg-muted/30 p-5">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Lightbulb className="size-4 text-amber-500" />
              Good to know
            </p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {guide.tips.map((t) => (
                <li key={t} className="text-pretty">
                  {t}
                </li>
              ))}
            </ul>
          </section>
        )}

        {faqs.length > 0 && (
          <section className="mt-10 max-w-2xl">
            <h2 className="font-heading text-lg font-semibold">Questions people ask</h2>
            <div className="mt-4">
              <FaqList faqs={faqs} showGuideLinks={false} />
            </div>
          </section>
        )}

        <nav className="mt-14 grid gap-3 border-t pt-8 sm:grid-cols-2" aria-label="More guides">
          {prev ? (
            <Link href={`/help/guides/${prev.slug}`} className="group rounded-2xl border p-4 hover:bg-muted/30">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowLeft className="size-3" /> Previous
              </span>
              <span className="mt-1 block font-medium">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/help/guides/${next.slug}`}
              className="group rounded-2xl border p-4 text-right hover:bg-muted/30"
            >
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Next <ArrowRight className="size-3" />
              </span>
              <span className="mt-1 block font-medium">{next.title}</span>
            </Link>
          )}
        </nav>
      </main>
    </div>
  );
}
