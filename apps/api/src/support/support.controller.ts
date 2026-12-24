import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { timingSafeEqual } from 'node:crypto';
import {
  SupportService,
  TICKET_KINDS,
  TICKET_STATUSES,
  type SupportTicketKind,
  type SupportTicketStatus,
} from './support.service';
import type { SubmitSupportMessageInput } from './support.service';
import { GithubIssuesService } from './github-issues.service';
import { SuperAdminGuard } from '../superadmin/superadmin-session.guard';

// Public — this is the platform's help/contact form (apps/web's /help,
// /[slug]/help and the admin's Report a problem page), reachable by
// logged-out shoppers and vendors alike.
@Controller('support')
export class SupportController {
  constructor(
    private readonly supportService: SupportService,
    private readonly github: GithubIssuesService,
  ) {}

  // Already has a honeypot + fill-time check in the service (see
  // support.service.ts) — this throttle is defense in depth on top of that.
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('contact')
  submit(
    @Body() body: SubmitSupportMessageInput,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.supportService.submit(body, userAgent ?? '');
  }

  // Read-only ticket feed for an agent or script, no sign-in: send
  // `Authorization: Bearer $SUPPORT_FEED_TOKEN`. Off (404) until the token
  // is set. See scripts/tickets.mjs.
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Get('feed')
  feed(
    @Headers('authorization') authorization?: string,
    @Query('status') status?: string,
    @Query('since') since?: string,
    @Query('limit') limit?: string,
  ) {
    const expected = process.env.SUPPORT_FEED_TOKEN;
    if (!expected || expected === 'CHANGE_ME') throw new NotFoundException();
    const given = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
    const a = Buffer.from(given);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException('Bad or missing feed token');
    }

    const statuses = (status ?? 'new,in_progress')
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is SupportTicketStatus => TICKET_STATUSES.includes(s as SupportTicketStatus));
    if (statuses.length === 0) throw new BadRequestException('Unknown status');
    const sinceDate = since ? new Date(since) : undefined;
    if (sinceDate && Number.isNaN(sinceDate.getTime())) {
      throw new BadRequestException('since must be an ISO date');
    }
    const take = Math.min(Math.max(Number(limit) || 50, 1), 200);
    return this.supportService.feed({ statuses, since: sinceDate, limit: take });
  }

  // GitHub "Issues" webhook: closing a linked issue marks its ticket Done
  // and emails the reporter. Signed with GITHUB_WEBHOOK_SECRET.
  @Post('github-webhook')
  @HttpCode(200)
  githubWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-hub-signature-256') signature?: string,
    @Headers('x-github-event') event?: string,
  ) {
    if (!this.github.verifyWebhook(req.rawBody, signature)) {
      throw new UnauthorizedException('Bad signature');
    }
    if (event !== 'issues') return { handled: false };
    const payload = req.body as {
      action?: string;
      issue?: { number?: number };
      repository?: { full_name?: string };
    };
    if (!this.github.isOurRepo(payload.repository?.full_name)) return { handled: false };
    return this.supportService.handleIssueEvent(payload.action, payload.issue?.number);
  }
}

// The superadmin Support inbox.
@Controller('superadmin/support')
@UseGuards(SuperAdminGuard)
export class SuperAdminSupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get()
  list(@Query('status') status?: string, @Query('kind') kind?: string) {
    if (status && !TICKET_STATUSES.includes(status as SupportTicketStatus)) {
      throw new BadRequestException('Invalid status filter');
    }
    if (kind && !TICKET_KINDS.includes(kind as SupportTicketKind)) {
      throw new BadRequestException('Invalid kind filter');
    }
    return this.supportService.list({
      status: status as SupportTicketStatus | undefined,
      kind: kind as SupportTicketKind | undefined,
    });
  }

  @Get('counts')
  counts() {
    return this.supportService.counts();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.supportService.get(id);
  }

  @Post(':id/status')
  setStatus(@Param('id') id: string, @Body('status') status: string) {
    if (!TICKET_STATUSES.includes(status as SupportTicketStatus)) {
      throw new BadRequestException('Invalid status');
    }
    return this.supportService.setStatus(id, status as SupportTicketStatus);
  }

  @Post(':id/github')
  sendToGithub(@Param('id') id: string, @Body() body: { title?: string; body?: string }) {
    return this.supportService.sendToGithub(id, body);
  }
}
