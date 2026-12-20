#!/usr/bin/env node
// Keeps the help docs in step with the product.
//
// Every guide in apps/web/src/lib/guides.ts (and every FAQ in lib/faqs.ts)
// lists the code it describes in `covers`. This script looks at the files
// being committed and, if any covered file changed while none of the docs
// did, names the guides, FAQs and videos to review and fails.
//
//   node scripts/check-docs.mjs              staged files (the pre-commit hook)
//   node scripts/check-docs.mjs main..HEAD   a commit range (CI, or before a push)
//   node scripts/check-docs.mjs --all        just check every `covers` path exists
//
// Changed the code but the docs really are still right? Commit with
// SKIP_DOCS_CHECK=1 (or put [docs-ok] in a range's commit messages).

import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const GUIDES = "apps/web/src/lib/guides.ts";
const FAQS = "apps/web/src/lib/faqs.ts";
// Touching any of these counts as "the docs were looked at".
const DOC_PATHS = [GUIDES, FAQS, "apps/web/src/components/guides/", "videos/", "apps/web/public/guides/"];

const read = (p) => readFileSync(join(ROOT, p), "utf8");
const sh = (cmd) => execSync(cmd, { cwd: ROOT, encoding: "utf8" }).trim();

/** Pull `covers: [...]` arrays out of TS source, keyed by the nearest slug/id. */
function parseCovers(src, keyField) {
  const out = [];
  const re = new RegExp(`\\b${keyField}: "([^"]+)"`, "g");
  const starts = [...src.matchAll(re)].map((m) => ({ key: m[1], at: m.index }));
  starts.forEach((s, i) => {
    const block = src.slice(s.at, starts[i + 1]?.at ?? src.length);
    const covers = block.match(/covers: \[((?:\s*"[^"]*",?)*)\s*\]/);
    const guide = block.match(/\bguide: "([^"]+)"/);
    out.push({
      key: s.key,
      guide: guide?.[1],
      covers: covers ? [...covers[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [],
    });
  });
  return out;
}

const guides = parseCovers(read(GUIDES), "slug");
const faqs = parseCovers(read(FAQS), "id");
const videos = new Set(
  readdirSync(join(ROOT, "apps/web/public/guides"))
    .filter((f) => f.endsWith(".mp4"))
    .map((f) => f.replace(/\.mp4$/, "")),
);

const matches = (file, cover) => (cover.endsWith("/") ? file.startsWith(cover) : file === cover);

// 1. Every `covers` path must exist, or the check silently stops working.
const missing = [];
for (const g of guides) for (const c of g.covers) if (!existsSync(join(ROOT, c))) missing.push(`guide ${g.key}: ${c}`);
for (const f of faqs) for (const c of f.covers) if (!existsSync(join(ROOT, c))) missing.push(`faq ${f.key}: ${c}`);
for (const g of guides) if (!g.covers.length) missing.push(`guide ${g.key}: has no covers`);
if (missing.length) {
  console.error("✖ Docs point at files that don't exist (moved or renamed?). Update `covers`:");
  for (const m of missing) console.error(`  - ${m}`);
  process.exit(1);
}
if (process.argv.includes("--all")) {
  console.log(`✓ ${guides.length} guides and ${faqs.length} FAQs, all covers exist.`);
  process.exit(0);
}

// 2. Did covered code change without the docs?
if (process.env.SKIP_DOCS_CHECK) process.exit(0);
const range = process.argv[2];
const changed = (range ? sh(`git diff --name-only ${range}`) : sh("git diff --cached --name-only"))
  .split("\n")
  .filter(Boolean);
if (range && /\[docs-ok\]/.test(sh(`git log --format=%B ${range}`))) process.exit(0);

const docsTouched = changed.some((f) => DOC_PATHS.some((d) => matches(f, d)));
if (docsTouched || !changed.length) process.exit(0);

const hits = new Map(); // guide slug -> changed files
for (const g of guides) {
  const files = changed.filter((f) => g.covers.some((c) => matches(f, c)));
  if (files.length) hits.set(g.slug ?? g.key, files);
}
const faqHits = faqs.filter((f) => changed.some((file) => f.covers.some((c) => matches(file, c))));
if (!hits.size && !faqHits.length) process.exit(0);

console.error("\n✖ You changed code that the help docs describe, but not the docs.\n");
for (const [slug, files] of hits) {
  const related = faqs.filter((f) => f.guide === slug).map((f) => f.key);
  console.error(`  Guide "${slug}"  (apps/web/src/lib/guides.ts)`);
  for (const f of files) console.error(`    changed: ${f}`);
  if (related.length) console.error(`    FAQs:    ${related.join(", ")}  (lib/faqs.ts)`);
  if (videos.has(slug)) console.error(`    video:   videos/  → re-render apps/web/public/guides/${slug}.mp4 if what's on screen changed`);
}
for (const f of faqHits) console.error(`  FAQ "${f.key}"  (lib/faqs.ts)`);
console.error(
  "\n  Update them in this commit. If they're still accurate, commit with SKIP_DOCS_CHECK=1.\n",
);
process.exit(1);
