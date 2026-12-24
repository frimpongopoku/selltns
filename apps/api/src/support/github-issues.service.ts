import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';

// Thin client for the one GitHub call Selltns makes: opening an issue from a
// support ticket. Uses a fine-grained token limited to Issues: read & write
// on a single repo, so a leaked token can't touch code.
//
//   GITHUB_ISSUES_TOKEN   fine-grained PAT (Issues: read and write)
//   GITHUB_ISSUES_REPO    "owner/repo", e.g. "frimpongopoku/selltns"
//   GITHUB_WEBHOOK_SECRET the secret set on the repo's "Issues" webhook
@Injectable()
export class GithubIssuesService {
  private readonly logger = new Logger(GithubIssuesService.name);
  private readonly token = process.env.GITHUB_ISSUES_TOKEN;
  private readonly repo = process.env.GITHUB_ISSUES_REPO;
  private readonly webhookSecret = process.env.GITHUB_WEBHOOK_SECRET;

  get configured(): boolean {
    return !!this.token && !!this.repo && /^[\w.-]+\/[\w.-]+$/.test(this.repo);
  }

  get repoName(): string | null {
    return this.configured ? this.repo! : null;
  }

  async createIssue(input: {
    title: string;
    body: string;
    labels: string[];
  }): Promise<{ number: number; url: string }> {
    if (!this.configured) {
      throw new ServiceUnavailableException(
        "GitHub isn't connected. Set GITHUB_ISSUES_TOKEN and GITHUB_ISSUES_REPO on the API.",
      );
    }
    const res = await fetch(
      `https://api.github.com/repos/${this.repo}/issues`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json',
          'User-Agent': 'selltns-support',
        },
        body: JSON.stringify(input),
      },
    );
    if (!res.ok) {
      const detail = await res.text();
      this.logger.error(
        `GitHub issue create failed (${res.status}): ${detail}`,
      );
      throw new ServiceUnavailableException(
        `GitHub refused the issue (${res.status}). Check the token can write Issues on ${this.repo}.`,
      );
    }
    const issue = (await res.json()) as { number: number; html_url: string };
    return { number: issue.number, url: issue.html_url };
  }

  /** Checks GitHub's X-Hub-Signature-256 header against the raw request body. */
  verifyWebhook(
    rawBody: Buffer | undefined,
    signature: string | undefined,
  ): boolean {
    if (!this.webhookSecret || !rawBody || !signature?.startsWith('sha256=')) {
      return false;
    }
    const expected = Buffer.from(
      `sha256=${createHmac('sha256', this.webhookSecret).update(rawBody).digest('hex')}`,
    );
    const given = Buffer.from(signature);
    return expected.length === given.length && timingSafeEqual(expected, given);
  }

  /** The issue's repo matches the one we file into (so a webhook on another repo can't close tickets). */
  isOurRepo(fullName: string | undefined): boolean {
    return (
      !!fullName &&
      !!this.repo &&
      fullName.toLowerCase() === this.repo.toLowerCase()
    );
  }
}
