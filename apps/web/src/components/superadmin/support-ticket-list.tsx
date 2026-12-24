import Link from "next/link";
import { TicketKindBadge, TicketStatusBadge } from "@/components/superadmin/status-badges";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import type {
  SupportTicket,
  SupportTicketCounts,
  SupportTicketKind,
  SupportTicketStatus,
} from "@/lib/superadmin-types";

// The superadmin Support inbox's list, given its data — the page fetches,
// this renders (and so does the dev-only worst-case route, app/dev/break-support).

const STATUS_TABS: { label: string; value: SupportTicketStatus | "all" }[] = [
  { label: "New", value: "new" },
  { label: "In progress", value: "in_progress" },
  { label: "Done", value: "done" },
  { label: "All", value: "all" },
];

const KIND_FILTERS: { label: string; value: SupportTicketKind | "all" }[] = [
  { label: "Everything", value: "all" },
  { label: "Problems", value: "bug" },
  { label: "Ideas", value: "suggestion" },
  { label: "Questions", value: "question" },
];

export const STATUSES: SupportTicketStatus[] = ["new", "in_progress", "done"];
export const KINDS: SupportTicketKind[] = ["bug", "suggestion", "question"];

function href(status: string, kind: string) {
  const qs = new URLSearchParams({ status });
  if (kind !== "all") qs.set("kind", kind);
  return `/superadmin/support?${qs}`;
}

// The API returns at most this many (support.service.ts list()).
const LIST_LIMIT = 200;

function from(t: SupportTicket) {
  return t.tenant?.slug ?? (t.audience === "biibisoft" ? "to Biibisoft" : "no shop");
}

export function SupportTicketList({
  tickets,
  counts,
  status,
  kind,
}: {
  tickets: SupportTicket[];
  counts: SupportTicketCounts;
  status: SupportTicketStatus | "all";
  kind: SupportTicketKind | "all";
}) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Support</h1>
      <p className="text-sm text-muted-foreground">
        Problems, ideas and questions from the help form. Send problems and ideas to GitHub to work on them.
      </p>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b">
        {STATUS_TABS.map((tab) => {
          const active = status === tab.value;
          const count = tab.value === "all" ? null : counts[tab.value];
          return (
            <Link
              key={tab.value}
              href={href(tab.value, kind)}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {count !== null && count > 0 && (
                <span className="rounded-full bg-muted px-1.5 font-mono text-[11px] tabular-nums">
                  {count.toLocaleString("en-GH")}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {KIND_FILTERS.map((f) => (
          <Link
            key={f.value}
            href={href(status, f.value)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              kind === f.value
                ? "border-primary bg-primary/10 text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {tickets.length === 0 ? (
        <p className="mt-4 rounded-xl border py-10 text-center text-sm text-muted-foreground">Nothing here.</p>
      ) : (
        <>
          {/* Phones: one card per ticket, the whole card opens it. */}
          <ul className="mt-4 divide-y overflow-hidden rounded-xl border md:hidden">
            {tickets.map((t) => (
              <li key={t.id} className="relative flex flex-col gap-1.5 p-4 transition-colors active:bg-muted/50">
                <div className="flex flex-wrap items-center gap-1.5">
                  <TicketKindBadge kind={t.kind} />
                  <TicketStatusBadge status={t.status} />
                  <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground">{formatDate(t.createdAt)}</span>
                </div>
                <Link
                  href={`/superadmin/support/${t.id}`}
                  className="line-clamp-3 text-sm break-words after:absolute after:inset-0"
                >
                  {t.message.trim()}
                </Link>
                <p className="truncate text-xs text-muted-foreground" title={t.name}>
                  {t.name} · {from(t)}
                  {t.githubIssueNumber ? ` · GitHub #${t.githubIssueNumber}` : ""}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-4 hidden overflow-x-auto rounded-xl border md:block">
            <Table className="table-fixed">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[45%]">Report</TableHead>
                  <TableHead className="w-28">Type</TableHead>
                  <TableHead className="w-48">From</TableHead>
                  <TableHead className="w-32">Status</TableHead>
                  <TableHead className="w-28">Sent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((t) => (
                  // The message link stretches over the whole row, so a
                  // one-word report is as easy to open as a long one.
                  <TableRow key={t.id} className="relative cursor-pointer">
                    <TableCell className="whitespace-normal">
                      <Link
                        href={`/superadmin/support/${t.id}`}
                        className="line-clamp-2 break-words after:absolute after:inset-0 hover:underline"
                      >
                        {t.message.trim()}
                      </Link>
                      {t.githubIssueNumber && (
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground">GitHub #{t.githubIssueNumber}</p>
                      )}
                    </TableCell>
                    <TableCell>
                      <TicketKindBadge kind={t.kind} />
                    </TableCell>
                    <TableCell>
                      <p className="truncate text-sm" title={t.name}>{t.name}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground" title={from(t)}>{from(t)}</p>
                    </TableCell>
                    <TableCell>
                      <TicketStatusBadge status={t.status} />
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{formatDate(t.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {tickets.length >= LIST_LIMIT && (
            <p className="mt-3 text-xs text-muted-foreground">
              Showing the newest {LIST_LIMIT}. Filter by type or status to find older ones.
            </p>
          )}
        </>
      )}
    </div>
  );
}
