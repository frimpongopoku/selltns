import Link from "next/link";
import { ArrowLeft, ExternalLink, Mail } from "lucide-react";
import { TicketKindBadge, TicketStatusBadge } from "@/components/superadmin/status-badges";
import { SupportTicketActions } from "@/components/superadmin/support-ticket-actions";
import { formatDateTime } from "@/lib/format";
import type { SupportTicketDetail } from "@/lib/superadmin-types";

// One support ticket, given its data (see support-ticket-list.tsx's note).
export function SupportTicketView({ ticket: t }: { ticket: SupportTicketDetail }) {
  const replySubject = encodeURIComponent("Re: your message to Selltns");

  return (
    <div className="max-w-2xl">
      <Link
        href="/superadmin/support"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to support
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-1 min-w-0 break-words text-2xl font-semibold">{t.name}</h1>
        <TicketKindBadge kind={t.kind} />
        <TicketStatusBadge status={t.status} />
      </div>
      <p className="font-mono text-sm break-all text-muted-foreground">
        {t.email} · {formatDateTime(t.createdAt)}
      </p>

      <div className="mt-6 rounded-xl border p-5">
        <p className="text-sm break-words whitespace-pre-wrap">{t.message}</p>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-4 rounded-xl border p-5 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">Shop</dt>
          <dd className="mt-0.5 text-sm font-medium">
            {t.tenant ? (
              <Link href={`/superadmin/stores/${t.tenant.id}`} className="hover:underline">
                {t.tenant.name}
              </Link>
            ) : t.audience === "biibisoft" ? (
              "Message to Biibisoft"
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">GitHub</dt>
          <dd className="mt-0.5 text-sm font-medium">
            {t.githubIssueUrl ? (
              <a href={t.githubIssueUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                Issue #{t.githubIssueNumber}
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              "Not sent"
            )}
          </dd>
        </div>
        {t.pageUrl && (
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Sent from</dt>
            <dd className="mt-0.5 font-mono text-xs break-all">
              <a href={t.pageUrl} target="_blank" rel="noreferrer" className="hover:underline">
                {t.pageUrl}
              </a>
            </dd>
          </div>
        )}
        {t.userAgent && (
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Device</dt>
            <dd className="mt-0.5 font-mono text-xs break-words text-muted-foreground">{t.userAgent}</dd>
          </div>
        )}
        {t.resolvedAt && (
          <div>
            <dt className="text-xs text-muted-foreground">Done</dt>
            <dd className="mt-0.5 font-mono text-xs">{formatDateTime(t.resolvedAt)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <SupportTicketActions ticket={t} />
        <a
          href={`mailto:${t.email}?subject=${replySubject}`}
          className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-accent"
        >
          <Mail className="h-4 w-4" />
          Reply by email
        </a>
      </div>
    </div>
  );
}
