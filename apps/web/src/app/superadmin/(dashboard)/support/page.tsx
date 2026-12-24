import { getSupportTicketCounts, listSupportTickets } from "@/lib/superadmin-api-server";
import { KINDS, STATUSES, SupportTicketList } from "@/components/superadmin/support-ticket-list";
import type { SupportTicketKind, SupportTicketStatus } from "@/lib/superadmin-types";

export const metadata = { title: "Support" };

export default async function SuperAdminSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; kind?: string }>;
}) {
  const params = await searchParams;
  const status = (params.status ?? "new") as SupportTicketStatus | "all";
  const kind = (KINDS.includes(params.kind as SupportTicketKind) ? params.kind : "all") as SupportTicketKind | "all";
  const [tickets, counts] = await Promise.all([
    listSupportTickets({
      status: STATUSES.includes(status as SupportTicketStatus) ? (status as SupportTicketStatus) : undefined,
      kind: kind === "all" ? undefined : kind,
    }),
    getSupportTicketCounts(),
  ]);

  return <SupportTicketList tickets={tickets} counts={counts} status={status} kind={kind} />;
}
