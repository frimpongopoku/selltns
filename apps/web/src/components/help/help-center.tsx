import Link from "next/link";
import { ArrowRight, BookOpen, MessageCircle, ListChecks } from "lucide-react";
import { waLink } from "@/lib/phone";
import { faqsFor } from "@/lib/faqs";
import { guidesForAudience } from "@/lib/guides";
import { SupportContactForm } from "./support-contact-form";
import { FaqList } from "./faq-list";

const SUPPORT_WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP_NUMBER;


export function HelpCenter({
  tenantId,
  tenantName,
  guidesOrigin = "",
}: {
  tenantId?: string;
  tenantName?: string;
  /** Prefix for guide links, set when this page is served on a shop's own domain. */
  guidesOrigin?: string;
}) {
  const whatsappHref = SUPPORT_WHATSAPP_NUMBER
    ? waLink(
        SUPPORT_WHATSAPP_NUMBER,
        tenantName
          ? `Hi, I need help with something on ${tenantName}'s store.`
          : "Hi, I need help with Selltns.",
      )
    : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="text-sm font-medium text-muted-foreground">Help</p>
      <h1 className="mt-1 text-3xl font-semibold">
        {tenantName ? `Need help with ${tenantName}?` : "How can we help?"}
      </h1>
      <p className="mt-3 text-muted-foreground">
        Most questions are answered below. If not, message us and we&apos;ll
        get back to you.
      </p>

      <section className="mt-10 rounded-xl border bg-muted/30 p-5">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-emerald-600" />
          <p className="text-sm font-medium">Getting a fast, useful reply</p>
        </div>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Say what you expected to happen, and what happened instead.</li>
          <li>If it&apos;s about an order, include the tracking link.</li>
          <li>A screenshot saves a lot of back-and-forth — attach one if you can.</li>
          <li>Let us know what device/browser you were using, if it seems relevant.</li>
        </ul>
      </section>

      {/* A shop's help page is for its customers; the platform page serves both. */}
      <section className="mt-10" id="customers">
        <h2 className="text-lg font-semibold">{tenantName ? "Frequently asked" : "Questions from customers"}</h2>
        <div className="mt-4">
          <FaqList faqs={faqsFor("customer")} guidesOrigin={guidesOrigin} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {guidesForAudience("customer").map((g) => (
            <Link
              key={g.slug}
              href={`${guidesOrigin}/help/guides/${g.slug}`}
              className="group flex items-center gap-3 rounded-xl border p-3 text-sm transition-colors hover:bg-muted/40"
            >
              <BookOpen className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex-1 font-medium">{g.title}</span>
              <ArrowRight className="size-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>

      {!tenantName && (
        <section className="mt-12" id="owners">
          <h2 className="text-lg font-semibold">Questions from shop owners</h2>
          <div className="mt-4">
            <FaqList faqs={faqsFor("owner")} />
          </div>
          <Link href="/help/guides" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium hover:underline">
            Step-by-step guides for running your shop
            <ArrowRight className="size-3.5" />
          </Link>
        </section>
      )}

      {whatsappHref && (
        <section className="mt-10 flex items-center justify-between gap-4 rounded-xl border bg-muted/30 p-5">
          <div>
            <p className="text-sm font-medium">Still stuck?</p>
            <p className="text-sm text-muted-foreground">Message us on WhatsApp.</p>
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Or send us a message</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Prefer not to use WhatsApp? Use this instead.
        </p>
        <div className="mt-4">
          <SupportContactForm tenantId={tenantId} />
        </div>
      </section>
    </div>
  );
}
