import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EMAIL_SERVICE, type EmailService } from '../email/email.service';
import { GithubIssuesService } from './github-issues.service';

export type SupportMessageAudience = 'platform' | 'biibisoft';
export type SupportTicketKind = 'bug' | 'suggestion' | 'question';
export type SupportTicketStatus = 'new' | 'in_progress' | 'done';

export const TICKET_KINDS: SupportTicketKind[] = [
  'bug',
  'suggestion',
  'question',
];
export const TICKET_STATUSES: SupportTicketStatus[] = [
  'new',
  'in_progress',
  'done',
];

export interface SubmitSupportMessageInput {
  name: string;
  email: string;
  message: string;
  pageUrl?: string;
  tenantId?: string;
  // "platform" (default) = the site's Help/Support form; "biibisoft" = the
  // storefront footer's "Contact the Biibisoft team" entry point.
  audience?: SupportMessageAudience;
  kind?: SupportTicketKind;
  // Anti-spam: a hidden field real users never fill, and a minimum
  // time-on-page a bot submitting instantly won't have waited out.
  honeypot?: string;
  formRenderedAt?: number;
}

const MIN_FILL_TIME_MS = 2000;
const MAX_MESSAGE_LENGTH = 5000;
const KIND_LABEL: Record<SupportTicketKind, string> = {
  bug: 'Problem',
  suggestion: 'Idea',
  question: 'Question',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * The page a report came from, with anything that could identify a shopper
 * or order taken out — safe to put in a public GitHub issue. Keeps the path
 * shape (/[shop]/track/[token] → /:shop/track/:token) so it's still useful.
 */
export function publicPagePath(pageUrl: string): string {
  if (!pageUrl) return '';
  try {
    const url = new URL(pageUrl);
    const parts = url.pathname.split('/').filter(Boolean);
    const cleaned = parts.map((part, i) => {
      if (
        i === 0 &&
        ![
          'admin',
          'help',
          'sheet',
          'drop',
          'demo',
          'register',
          'superadmin',
        ].includes(part)
      ) {
        return ':shop';
      }
      // IDs and tokens: anything long or with digits mixed in.
      if (part.length > 12 || /\d/.test(part)) return ':id';
      return part;
    });
    return `/${cleaned.join('/')}`;
  } catch {
    return '';
  }
}

/**
 * Message text with contact details and IDs taken out, for the public feed:
 * emails, phone numbers, and the IDs/tokens in any link (a tracking link
 * would otherwise open someone's order).
 */
export function redactText(text: string): string {
  return (
    text
      .replace(/https?:\/\/[^\s<>"')]+/gi, (url) => {
        try {
          return `${new URL(url).host}${publicPagePath(url)}`;
        } catch {
          return '[link]';
        }
      })
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]')
      // Ghana numbers (024 123 4567, +233 24 123 4567) and other
      // international ones (+44 7700 900123). Plain digit runs like error
      // codes, prices and dates are left alone.
      .replace(/(?:\+233[\s-]?|\b0)[235]\d[\s-]?\d{3}[\s-]?\d{4}\b/g, '[phone]')
      .replace(/\+\d{1,3}[\s-]?\d(?:[\s-]?\d){6,12}\b/g, '[phone]')
  );
}

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);
  private readonly notifyEmail = process.env.PLATFORM_SUPPORT_EMAIL;
  private readonly biibisoftEmail =
    process.env.BIIBISOFT_CONTACT_EMAIL ?? 'hello@biibisoft.com';

  constructor(
    private readonly prisma: PrismaService,
    @Inject(EMAIL_SERVICE) private readonly emailService: EmailService,
    private readonly github: GithubIssuesService,
  ) {}

  async submit(
    input: SubmitSupportMessageInput,
    userAgent = '',
  ): Promise<{ id: string }> {
    if (input.honeypot) {
      // Silently accept-and-drop — telling a bot it was caught just
      // teaches it to leave the honeypot field blank next time.
      return { id: 'ok' };
    }
    if (
      input.formRenderedAt &&
      Date.now() - input.formRenderedAt < MIN_FILL_TIME_MS
    ) {
      throw new BadRequestException('Please try again.');
    }

    const name = input.name?.trim() ?? '';
    const email = input.email?.trim() ?? '';
    const message = input.message?.trim() ?? '';
    if (!name || !email || !message) {
      throw new BadRequestException('Name, email, and message are required.');
    }
    if (name.length > 120 || email.length > 254) {
      throw new BadRequestException('That name or email is too long.');
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      throw new BadRequestException(
        'That message is too long. Please keep it under 5,000 characters.',
      );
    }

    const audience: SupportMessageAudience =
      input.audience === 'biibisoft' ? 'biibisoft' : 'platform';
    const kind: SupportTicketKind = TICKET_KINDS.includes(
      input.kind as SupportTicketKind,
    )
      ? (input.kind as SupportTicketKind)
      : 'question';

    const saved = await this.prisma.supportMessage.create({
      data: {
        name,
        email,
        message,
        pageUrl: input.pageUrl ?? '',
        tenantId: input.tenantId,
        audience,
        kind,
        userAgent: userAgent.slice(0, 500),
      },
    });

    const notifyEmail =
      audience === 'biibisoft' ? this.biibisoftEmail : this.notifyEmail;
    const subject =
      audience === 'biibisoft'
        ? `Message to Biibisoft from ${name}`
        : `${KIND_LABEL[kind]} from ${name}`;

    if (notifyEmail) {
      await this.emailService
        .send({
          to: notifyEmail,
          subject,
          html: `
            <p><strong>Type:</strong> ${KIND_LABEL[kind]}</p>
            <p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
            ${input.pageUrl ? `<p><strong>Page:</strong> ${escapeHtml(input.pageUrl)}</p>` : ''}
            ${input.tenantId ? `<p><strong>Tenant ID:</strong> ${escapeHtml(input.tenantId)}</p>` : ''}
            <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
          `,
          text: `Type: ${KIND_LABEL[kind]}\nFrom: ${name} (${email})\n${input.pageUrl ? `Page: ${input.pageUrl}\n` : ''}${input.tenantId ? `Tenant ID: ${input.tenantId}\n` : ''}\n${message}`,
        })
        .catch((err) => {
          // The message is already persisted — a failed notification
          // shouldn't fail the whole request, just get logged for follow-up.
          this.logger.error(
            `Failed to send support notification email: ${err}`,
          );
        });
    } else {
      this.logger.warn(
        `${audience === 'biibisoft' ? 'BIIBISOFT_CONTACT_EMAIL' : 'PLATFORM_SUPPORT_EMAIL'} not set — support message saved but no notification sent.`,
      );
    }

    return { id: saved.id };
  }

  // ── Superadmin inbox ──────────────────────────────────────────

  private async withTenants<T extends { tenantId: string | null }>(rows: T[]) {
    const ids = [
      ...new Set(
        rows.map((r) => r.tenantId).filter((id): id is string => !!id),
      ),
    ];
    const tenants = ids.length
      ? await this.prisma.tenant.findMany({
          where: { id: { in: ids } },
          select: { id: true, name: true, slug: true },
        })
      : [];
    const byId = new Map(tenants.map((t) => [t.id, t]));
    return rows.map((r) => ({
      ...r,
      tenant: r.tenantId ? (byId.get(r.tenantId) ?? null) : null,
    }));
  }

  async list(filter: {
    status?: SupportTicketStatus;
    kind?: SupportTicketKind;
  }) {
    const rows = await this.prisma.supportMessage.findMany({
      where: { status: filter.status, kind: filter.kind },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return this.withTenants(rows);
  }

  async counts() {
    const grouped = await this.prisma.supportMessage.groupBy({
      by: ['status'],
      _count: { _all: true },
    });
    const out: Record<SupportTicketStatus, number> = {
      new: 0,
      in_progress: 0,
      done: 0,
    };
    for (const g of grouped) {
      if (g.status in out) out[g.status as SupportTicketStatus] = g._count._all;
    }
    return out;
  }

  async get(id: string) {
    const row = await this.prisma.supportMessage.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Ticket not found');
    const [withTenant] = await this.withTenants([row]);
    return {
      ...withTenant,
      githubConfigured: this.github.configured,
      githubRepo: this.github.repoName,
      // What "Send to GitHub" pre-fills — the superadmin edits it before it
      // goes public.
      githubDraft: this.githubDraft(row),
    };
  }

  private githubDraft(row: {
    id: string;
    kind: string;
    message: string;
    pageUrl: string;
    userAgent: string;
  }) {
    const firstLine = row.message.split('\n').find((l) => l.trim()) ?? '';
    const title =
      firstLine.length > 80
        ? `${firstLine.slice(0, 77).trimEnd()}…`
        : firstLine;
    const page = publicPagePath(row.pageUrl);
    const body = [
      row.message,
      '',
      '---',
      page ? `**Page:** \`${page}\`` : null,
      row.userAgent ? `**Device:** ${row.userAgent}` : null,
      `**Selltns ticket:** \`${row.id}\``,
      '',
      "_Filed from a Selltns support report. The reporter's details stay private in the superadmin Support inbox._",
    ]
      .filter((line) => line !== null)
      .join('\n');
    return { title, body };
  }

  async setStatus(id: string, status: SupportTicketStatus) {
    const row = await this.prisma.supportMessage.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Ticket not found');
    return this.applyStatus(row, status);
  }

  private async applyStatus(
    row: {
      id: string;
      status: string;
      kind: string;
      name: string;
      email: string;
      message: string;
    },
    status: SupportTicketStatus,
  ) {
    if (row.status === status) return { ok: true as const, notified: false };
    await this.prisma.supportMessage.update({
      where: { id: row.id },
      data: { status, resolvedAt: status === 'done' ? new Date() : null },
    });
    // Tell the reporter their bug or idea is done. Questions are answered by
    // email directly, so they'd only get a confusing second message.
    let notified = false;
    if (status === 'done' && row.kind !== 'question') {
      notified = true;
      await this.emailService
        .send({
          to: row.email,
          subject:
            row.kind === 'bug'
              ? 'The problem you reported on Selltns is fixed'
              : 'Your Selltns idea is done',
          html: `
            <p>Hi ${escapeHtml(row.name)},</p>
            <p>${row.kind === 'bug' ? "Thanks for reporting this. It's now fixed." : "Thanks for the idea. We've built it."}</p>
            <blockquote style="margin: 0; padding-left: 12px; border-left: 3px solid #ddd; color: #555; white-space: pre-wrap;">${escapeHtml(row.message.slice(0, 600))}</blockquote>
            <p>If something still isn't right, reply to this email.</p>
            <p>— The Selltns team</p>
          `,
          text: `Hi ${row.name},\n\n${row.kind === 'bug' ? "Thanks for reporting this. It's now fixed." : "Thanks for the idea. We've built it."}\n\n> ${row.message.slice(0, 600)}\n\nIf something still isn't right, reply to this email.\n\n— The Selltns team`,
        })
        .catch((err) => {
          notified = false;
          this.logger.error(
            `Failed to email reporter for ticket ${row.id}: ${err}`,
          );
        });
    }
    return { ok: true as const, notified };
  }

  async sendToGithub(id: string, input: { title?: string; body?: string }) {
    const row = await this.prisma.supportMessage.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Ticket not found');
    if (row.githubIssueNumber) {
      throw new BadRequestException('This ticket is already on GitHub.');
    }
    const title = input.title?.trim() ?? '';
    const body = input.body?.trim() ?? '';
    if (!title) throw new BadRequestException('Give the issue a title.');
    if (title.length > 200)
      throw new BadRequestException('Keep the title under 200 characters.');

    const issue = await this.github.createIssue({
      title,
      body,
      labels: [
        row.kind === 'bug'
          ? 'bug'
          : row.kind === 'suggestion'
            ? 'suggestion'
            : 'question',
        'from-support',
      ],
    });
    await this.prisma.supportMessage.update({
      where: { id },
      data: {
        githubIssueNumber: issue.number,
        githubIssueUrl: issue.url,
        status: row.status === 'new' ? 'in_progress' : row.status,
      },
    });
    return issue;
  }

  // ── GitHub webhook ────────────────────────────────────────────

  /** Closing a linked issue finishes its ticket; reopening puts it back in progress. */
  async handleIssueEvent(
    action: string | undefined,
    issueNumber: number | undefined,
  ) {
    if (!issueNumber || (action !== 'closed' && action !== 'reopened')) {
      return { handled: false };
    }
    const rows = await this.prisma.supportMessage.findMany({
      where: { githubIssueNumber: issueNumber },
    });
    for (const row of rows) {
      await this.applyStatus(row, action === 'closed' ? 'done' : 'in_progress');
    }
    return { handled: rows.length > 0 };
  }

  // ── Bot feed ──────────────────────────────────────────────────

  /**
   * Problem reports and ideas, readable by anyone without signing in, so an
   * agent can pick them up and fix them (scripts/tickets.mjs). Public, so it
   * never includes who sent it or their shop, skips questions (often
   * personal) and messages to Biibisoft, and redacts the text.
   */
  async feed(filter: {
    statuses: SupportTicketStatus[];
    since?: Date;
    limit: number;
  }) {
    const rows = await this.prisma.supportMessage.findMany({
      where: {
        audience: 'platform',
        kind: { in: ['bug', 'suggestion'] },
        status: { in: filter.statuses },
        createdAt: filter.since ? { gte: filter.since } : undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: filter.limit,
    });
    return rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      status: r.status,
      message: redactText(r.message),
      page: publicPagePath(r.pageUrl),
      device: r.userAgent,
      githubIssue: r.githubIssueUrl,
      createdAt: r.createdAt,
      resolvedAt: r.resolvedAt,
    }));
  }
}
