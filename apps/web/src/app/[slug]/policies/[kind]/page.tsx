import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTenantBySlug } from "@/lib/api";
import { getCanonicalUrl } from "@/lib/canonical";
import { policyMeta, writtenPolicies, type PolicyKind } from "@/lib/policies";
import { isCustomDomainRequest } from "@/lib/request-host";
import { storeHref } from "@/lib/store-href";

// A shop's own Delivery, Privacy or Terms page, written in Configure pages →
// Policies. Plain text: blank lines split paragraphs, and a short line on
// its own (no closing punctuation) above text becomes a heading.

async function load(slug: string, kind: string) {
  const tenant = await getTenantBySlug(slug).catch(() => null);
  const meta = policyMeta(kind);
  const text = meta && tenant?.policies?.[meta.kind]?.trim();
  return tenant && meta && text ? { tenant, meta, text } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; kind: string }>;
}): Promise<Metadata> {
  const { slug, kind } = await params;
  const page = await load(slug, kind);
  if (!page) return { title: "Page not found" };
  const title = `${page.meta.title} — ${page.tenant.name}`;
  const description = page.text.replace(/\s+/g, " ").slice(0, 160);
  const canonical = getCanonicalUrl(page.tenant, `/policies/${page.meta.kind}`);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      siteName: page.tenant.name,
    },
  };
}

const isHeading = (line: string) =>
  line.length <= 60 && !/[.!?:,;)]$/.test(line.trim());

function Body({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) =>
    b
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
  );
  return (
    <div className="mt-8 flex flex-col gap-5">
      {blocks.map((lines, i) => {
        const heading =
          lines.length > 1 && isHeading(lines[0])
            ? lines[0]
            : lines.length === 1 && isHeading(lines[0]) && blocks[i + 1]
              ? lines[0]
              : null;
        const rest = heading ? lines.slice(1) : lines;
        return (
          <section key={i}>
            {heading && (
              <h2 className="store-heading text-lg font-semibold">{heading}</h2>
            )}
            {rest.length > 0 && (
              <p className="store-muted mt-1.5 leading-relaxed break-words">
                {rest.map((line, j) => (
                  <span key={j}>
                    {j > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string; kind: string }>;
}) {
  const { slug, kind } = await params;
  const page = await load(slug, kind);
  if (!page) notFound();
  const isCustomDomain = await isCustomDomainRequest();
  const others = writtenPolicies(page.tenant.policies).filter(
    (k: PolicyKind) => k !== page.meta.kind,
  );

  return (
    <article className="mx-auto max-w-2xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20 lg:px-8">
      <p className="store-muted text-sm">{page.tenant.name}</p>
      <h1 className="store-heading mt-1 text-3xl leading-tight sm:text-4xl">
        {page.meta.title}
      </h1>
      <Body text={page.text} />
      {others.length > 0 && (
        <nav className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--store-border)] pt-6 text-sm">
          {others.map((k) => (
            <Link
              key={k}
              href={storeHref(slug, isCustomDomain, `/policies/${k}`)}
              className="transition-colors hover:text-[var(--store-primary)]"
            >
              {policyMeta(k)!.title}
            </Link>
          ))}
        </nav>
      )}
    </article>
  );
}
