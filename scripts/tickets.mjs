#!/usr/bin/env node
// Read Selltns support tickets without signing in — for you, a script or an
// agent (e.g. "Claude, run npm run tickets and fix the newest bug").
//
//   SELLTNS_API_URL=https://api.selltns.com SUPPORT_FEED_TOKEN=... npm run tickets
//   npm run tickets -- --status=new,in_progress,done --since=2026-12-01 --json
//
// The token is the API's SUPPORT_FEED_TOKEN. The feed is read-only and
// leaves out reporters' names and emails. Both variables can also live in
// a git-ignored .env.tickets at the repo root.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envFile = join(root, ".env.tickets");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
);

const api = (process.env.SELLTNS_API_URL ?? "http://localhost:4311").replace(/\/$/, "");
const token = process.env.SUPPORT_FEED_TOKEN;
if (!token) {
  console.error("Set SUPPORT_FEED_TOKEN (and SELLTNS_API_URL) in the environment or in .env.tickets.");
  process.exit(1);
}

const qs = new URLSearchParams();
if (args.status) qs.set("status", args.status);
if (args.since) qs.set("since", args.since);
if (args.limit) qs.set("limit", args.limit);

const res = await fetch(`${api}/support/feed?${qs}`, {
  headers: { Authorization: `Bearer ${token}` },
});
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
    if (t.shop) console.log(`   shop: ${t.shop}`);
    if (t.page) console.log(`   page: ${t.page}`);
    if (t.device) console.log(`   device: ${t.device}`);
    if (t.githubIssue) console.log(`   github: ${t.githubIssue}`);
    console.log(t.message.replace(/^/gm, "   "));
    console.log("");
  }
}
