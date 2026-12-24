import type { VerificationStatus } from "./types";

export interface SuperAdminOverview {
  tenantCount: number;
  orderCount: number;
  gmv: number;
  pendingVerificationCount: number;
  signupsByDay: { date: string; count: number }[];
}

export type VerificationRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface VerificationListItem {
  id: string;
  tenantId: string;
  legalName: string;
  ghanaCardNumber: string;
  status: VerificationRequestStatus;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  tenant: { name: string; slug: string };
}

export interface VerificationDetail extends VerificationListItem {
  idPhotoKey: string;
  selfiePhotoKey: string | null;
  ownerEmail: string | null;
}

export interface SuperAdminTenant {
  id: string;
  name: string;
  slug: string;
  verificationStatus: VerificationStatus;
  suspended: boolean;
  suspendedReason: string | null;
  createdAt: string;
  plan: PlanTier;
}

export interface SuperAdminTenantOwner {
  id: string;
  name: string;
  email: string;
  verified: boolean;
}

export interface SuperAdminTenantDetail extends SuperAdminTenant {
  owner: SuperAdminTenantOwner | null;
}

export interface SuperAdminAdmin {
  id: string;
  email: string;
  name: string | null;
  invitedAt: string;
  acceptedAt: string | null;
}

export type PlanTier = "FREE" | "GROWTH" | "PRO";

export interface PlatformPaymentMethod {
  id: string;
  type: "MOMO" | "BANK";
  label: string;
  details: Record<string, string>;
  isEnabled: boolean;
  isPreferred: boolean;
}

export type UpgradeRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface UpgradeRequestListItem {
  id: string;
  tenantId: string;
  requestedPlan: PlanTier;
  referenceNote: string;
  status: UpgradeRequestStatus;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  tenant: { name: string; slug: string; plan: PlanTier };
}

// Support inbox — reports from the help form, as tickets.
export type SupportTicketKind = "bug" | "suggestion" | "question";
export type SupportTicketStatus = "new" | "in_progress" | "done";

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  message: string;
  pageUrl: string;
  tenantId: string | null;
  tenant: { id: string; name: string; slug: string } | null;
  audience: "platform" | "biibisoft";
  kind: SupportTicketKind;
  status: SupportTicketStatus;
  userAgent: string;
  githubIssueNumber: number | null;
  githubIssueUrl: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface SupportTicketDetail extends SupportTicket {
  githubConfigured: boolean;
  githubRepo: string | null;
  githubDraft: { title: string; body: string };
}

export type SupportTicketCounts = Record<SupportTicketStatus, number>;
