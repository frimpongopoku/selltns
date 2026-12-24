import { getSupportTicket } from "@/lib/superadmin-api-server";
import { SupportTicketView } from "@/components/superadmin/support-ticket-view";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await getSupportTicket(id).catch(() => null);
  return { title: ticket ? `Ticket from ${ticket.name}` : "Ticket" };
}

export default async function SuperAdminSupportTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = await getSupportTicket(id);
  return <SupportTicketView ticket={ticket} />;
}
