#!/usr/bin/env node
// Read Selltns problem reports and ideas — no sign-in, no key. The feed is
// public and de-identified (no names, emails or shops; contact details in
// the text are redacted), see apps/api/src/support/support.service.ts feed().
//
//   npm run tickets                                  open problems and ideas
//   npm run tickets -- --status=new,in_progress,done --since=2026-12-01
//   npm run tickets -- --json
//   SELLTNS_API_URL=http://localhost:4311 npm run tickets   against local API

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
);

const api = (process.env.SELLTNS_API_URL ?? "https://api.selltns.com").replace(/\/$/, "");

const qs = new URLSearchParams();
if (args.status) qs.set("status", args.status);
if (args.since) qs.set("since", args.since);
if (args.limit) qs.set("limit", args.limit);

const res = await fetch(`${api}/support/feed?${qs}`);
if (!res.ok) {
  console.error(`Feed request failed (${res.status}): ${await res.text()}`);
  process.exit(1);
}
const tickets = await res.json();

if (args.json) {
  console.log(JSON.stringify(tickets, null, 2));
} else if (tickets.length === 0) {
  console.log("No tickets.");
} else {
  for (const t of tickets) {
    console.log(`── ${t.kind.toUpperCase()} · ${t.status} · ${t.createdAt.slice(0, 10)} · ${t.id}`);
    if (t.page) console.log(`   page: ${t.page}`);
    if (t.device) console.log(`   device: ${t.device}`);
    if (t.githubIssue) console.log(`   github: ${t.githubIssue}`);
    console.log(t.message.replace(/^/gm, "   "));
    console.log("");
  }
}
