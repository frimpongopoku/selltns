import { Badge } from "@/components/ui/badge";
import type { SupportTicketKind, SupportTicketStatus, VerificationRequestStatus } from "@/lib/superadmin-types";

// Status color meaning (verified=green, rejected=red, pending=amber) stays
// constant everywhere in the app, storefront included — only the console's
// neutral chrome goes violet. Overrides Badge's default variant (which
// would otherwise inherit the scope's violet primary) with explicit
// semantic colors, same technique as team-manager.tsx's ROLE_STYLES.
export function VerifiedPill({ label = "Verified" }: { label?: string }) {
  return (
    <Badge className="border-transparent bg-emerald-500/15 text-emerald-400">{label}</Badge>
  );
}

const REQUEST_STATUS_CLASS: Record<VerificationRequestStatus, string> = {
  PENDING: "border-transparent bg-amber-500/15 text-amber-400",
  APPROVED: "border-transparent bg-emerald-500/15 text-emerald-400",
  REJECTED: "border-transparent bg-red-500/15 text-red-400",
};

export function RequestStatusBadge({ status }: { status: VerificationRequestStatus }) {
  return <Badge className={REQUEST_STATUS_CLASS[status]}>{status}</Badge>;
}

const TICKET_STATUS: Record<SupportTicketStatus, { label: string; className: string }> = {
  new: { label: "New", className: "border-transparent bg-amber-500/15 text-amber-400" },
  in_progress: { label: "In progress", className: "border-transparent bg-sky-500/15 text-sky-400" },
  done: { label: "Done", className: "border-transparent bg-emerald-500/15 text-emerald-400" },
};

export function TicketStatusBadge({ status }: { status: SupportTicketStatus }) {
  const s = TICKET_STATUS[status] ?? TICKET_STATUS.new;
  return <Badge className={s.className}>{s.label}</Badge>;
}

export const TICKET_KIND_LABEL: Record<SupportTicketKind, string> = {
  bug: "Problem",
  suggestion: "Idea",
  question: "Question",
};

export function TicketKindBadge({ kind }: { kind: SupportTicketKind }) {
  return (
    <Badge variant="outline" className="font-normal">
      {TICKET_KIND_LABEL[kind] ?? kind}
    </Badge>
  );
}
