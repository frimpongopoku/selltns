import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/faqs";
import { getGuide } from "@/lib/guides";

// Questions as native <details>, so they open without JS and are found by
// the browser's find-in-page. Each answer links to its full guide.
export function FaqList({
  faqs,
  showGuideLinks = true,
  guidesOrigin = "",
}: {
  faqs: Faq[];
  showGuideLinks?: boolean;
  guidesOrigin?: string;
}) {
  return (
    <div className="flex flex-col divide-y rounded-xl border">
      {faqs.map((item) => {
        const guide = item.guide ? getGuide(item.guide) : undefined;
        return (
          <details key={item.id} id={`faq-${item.id}`} className="group scroll-mt-24 p-4 open:bg-muted/30">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-medium marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="text-pretty">{item.q}</span>
              <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-sm text-pretty text-muted-foreground">{item.a}</p>
            {showGuideLinks && guide && (
              <Link
                href={`${guidesOrigin}/help/guides/${guide.slug}`}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium hover:underline"
              >
                {guide.title}
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </details>
        );
      })}
    </div>
  );
}
