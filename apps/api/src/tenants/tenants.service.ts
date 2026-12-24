import {
  SEO_DESCRIPTION_MAX,
  SEO_TITLE_MAX,
  seoText,
} from '../common/seo-text';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RESERVED_SLUGS } from '../common/reserved-slugs';
import type { Tenant, ThemeTokens } from '../common/types';
import { DOMAIN_PROVIDER } from '../domains/domain-provider';
import type { DomainProvider, DomainStatus } from '../domains/domain-provider';

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DOMAIN_PATTERN = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface SlugAvailability {
  available: boolean;
  reason?: 'invalid' | 'reserved' | 'taken';
}

export interface CustomDomainInfo extends DomainStatus {
  domain: string | null;
}

@Injectable()
export class TenantsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(DOMAIN_PROVIDER) private readonly domainProvider: DomainProvider,
  ) {}

  async findBySlug(slug: string): Promise<Tenant> {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) throw new NotFoundException(`Store "${slug}" not found`);
    return tenant as unknown as Tenant;
  }

  async checkSlugAvailability(slug: string): Promise<SlugAvailability> {
    if (slug.length < 3 || slug.length > 63 || !SLUG_PATTERN.test(slug)) {
      return { available: false, reason: 'invalid' };
    }
    if (RESERVED_SLUGS.has(slug)) {
      return { available: false, reason: 'reserved' };
    }
    const existing = await this.prisma.tenant.findUnique({ where: { slug } });
    return existing
      ? { available: false, reason: 'taken' }
      : { available: true };
  }

  async updateTheme(
    tenantId: string,
    themeTokens: ThemeTokens,
  ): Promise<Tenant> {
    const tenant = await this.prisma.tenant
      .update({
        where: { id: tenantId },
        data: { themeTokens: themeTokens as object },
      })
      .catch(() => {
        throw new NotFoundException(`Tenant ${tenantId} not found`);
      });
    return tenant as unknown as Tenant;
  }

  async updateProfile(
    tenantId: string,
    input: {
      name?: string;
      phoneNumber?: string | null;
      whatsappNumber?: string | null;
      logoUrl?: string | null;
      socialLinks?: Partial<Record<SocialNetwork, string | null>>;
      seoTitle?: string;
      seoDescription?: string;
      shareImage?: string | null;
    },
  ): Promise<Tenant> {
    const socialLinks =
      input.socialLinks === undefined
        ? undefined
        : normalizeSocialLinks(input.socialLinks);
    const name = input.name?.trim();
    if (input.name !== undefined && !name) {
      throw new BadRequestException('Store name is required.');
    }
    if (name && name.length > 100) {
      throw new BadRequestException(
        'Store name must be 100 characters or fewer.',
      );
    }
    const tenant = await this.prisma.tenant
      .update({
        where: { id: tenantId },
        data: {
          name,
          phoneNumber: input.phoneNumber,
          whatsappNumber: input.whatsappNumber,
          logoUrl: input.logoUrl,
          socialLinks,
          seoTitle: seoText(input.seoTitle, SEO_TITLE_MAX, 'title'),
          seoDescription: seoText(
            input.seoDescription,
            SEO_DESCRIPTION_MAX,
            'description',
          ),
          shareImage: input.shareImage,
        },
      })
      .catch(() => {
        throw new NotFoundException(`Tenant ${tenantId} not found`);
      });
    return tenant as unknown as Tenant;
  }

  async updateOwnershipInfo(
    tenantId: string,
    input: {
      ownerDisplayName?: string;
      ownerTitle?: string;
      ownerBio?: string;
      ownerInfoVisible?: boolean;
    },
  ): Promise<Tenant> {
    const tenant = await this.prisma.tenant
      .update({
        where: { id: tenantId },
        // Only these fields: the body comes straight from the request, and
        // passing it through whole would let it set any tenant column.
        data: {
          ownerDisplayName: text(input.ownerDisplayName, 'Name', 200),
          ownerTitle: text(input.ownerTitle, 'Title', 200),
          ownerBio: text(input.ownerBio, 'Bio', 5000),
          ownerInfoVisible: bool(input.ownerInfoVisible),
        },
      })
      .catch(() => {
        throw new NotFoundException(`Tenant ${tenantId} not found`);
      });
    return tenant as unknown as Tenant;
  }

  async updateContactSection(
    tenantId: string,
    input: { contactEmail?: string | null; contactSectionVisible?: boolean },
  ): Promise<Tenant> {
    const contactEmail =
      input.contactEmail !== undefined
        ? input.contactEmail?.trim() || null
        : undefined;
    if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) {
      throw new BadRequestException('Enter a valid email address.');
    }
    const tenant = await this.prisma.tenant
      .update({
        where: { id: tenantId },
        data: {
          contactEmail,
          contactSectionVisible: bool(input.contactSectionVisible),
        },
      })
      .catch(() => {
        throw new NotFoundException(`Tenant ${tenantId} not found`);
      });
    return tenant as unknown as Tenant;
  }

  async updateStorefrontCopy(
    tenantId: string,
    input: { heroTagline?: string; footerTagline?: string },
  ): Promise<Tenant> {
    const tenant = await this.prisma.tenant
      .update({
        where: { id: tenantId },
        data: {
          heroTagline: text(input.heroTagline, 'Homepage tagline', 500),
          footerTagline: text(input.footerTagline, 'Footer line', 500),
        },
      })
      .catch(() => {
        throw new NotFoundException(`Tenant ${tenantId} not found`);
      });
    return tenant as unknown as Tenant;
  }

  /** Sets any of the shop's policy texts; blank removes that page. */
  async updatePolicies(
    tenantId: string,
    input: Partial<Record<PolicyKind, unknown>>,
  ): Promise<Tenant> {
    const current = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { policies: true },
    });
    if (!current) throw new NotFoundException(`Tenant ${tenantId} not found`);
    const policies: Partial<Record<PolicyKind, string>> = {
      ...(current.policies as Partial<Record<PolicyKind, string>>),
    };
    for (const kind of POLICY_KINDS) {
      const value = text(input?.[kind], 'A policy', MAX_POLICY_LENGTH);
      if (value === undefined) continue;
      const trimmed = value.trim();
      if (trimmed) policies[kind] = trimmed;
      else delete policies[kind];
    }
    const tenant = await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { policies },
    });
    return tenant as unknown as Tenant;
  }

  async updateAffiliateDisclosure(
    tenantId: string,
    visible: boolean,
  ): Promise<Tenant> {
    const tenant = await this.prisma.tenant
      .update({
        where: { id: tenantId },
        data: { affiliateDisclosureVisible: visible },
      })
      .catch(() => {
        throw new NotFoundException(`Tenant ${tenantId} not found`);
      });
    return tenant as unknown as Tenant;
  }

  async updateBespokeRequests(
    tenantId: string,
    enabled: boolean,
  ): Promise<Tenant> {
    const tenant = await this.prisma.tenant
      .update({
        where: { id: tenantId },
        data: { bespokeRequestsEnabled: enabled },
      })
      .catch(() => {
        throw new NotFoundException(`Tenant ${tenantId} not found`);
      });
    return tenant as unknown as Tenant;
  }

  async getDomainStatus(tenantId: string): Promise<CustomDomainInfo> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });
    if (!tenant) throw new NotFoundException(`Tenant ${tenantId} not found`);
    if (!tenant.customDomain) {
      return { domain: null, verified: false, instructions: [] };
    }
    const status = await this.domainProvider.getStatus(tenant.customDomain);
    if (status.verified !== tenant.domainVerified) {
      await this.prisma.tenant.update({
        where: { id: tenantId },
        data: { domainVerified: status.verified },
      });
    }
    return { domain: tenant.customDomain, ...status };
  }

  async setDomain(
    tenantId: string,
    rawDomain: string,
  ): Promise<CustomDomainInfo> {
    const domain = rawDomain.trim().toLowerCase();
    if (!DOMAIN_PATTERN.test(domain)) {
      throw new ConflictException(
        "That doesn't look like a valid domain (e.g. myshop.com).",
      );
    }
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });
    if (!tenant) throw new NotFoundException(`Tenant ${tenantId} not found`);
    if (tenant.customDomain === domain) {
      return this.getDomainStatus(tenantId);
    }
    const existing = await this.prisma.tenant.findFirst({
      where: { customDomain: domain, id: { not: tenantId } },
    });
    if (existing) {
      throw new ConflictException(
        'That domain is already connected to another store.',
      );
    }
    // Switching domains, not just adding one for the first time — release
    // the old one from the provider first so nothing stays half-registered
    // (e.g. still claimed on the Vercel project) once it's replaced.
    if (tenant.customDomain) {
      await this.domainProvider.removeDomain(tenant.customDomain);
    }
    const status = await this.domainProvider.addDomain(domain);
    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { customDomain: domain, domainVerified: status.verified },
    });
    return { domain, ...status };
  }

  async removeDomain(tenantId: string): Promise<void> {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });
    if (!tenant) throw new NotFoundException(`Tenant ${tenantId} not found`);
    if (tenant.customDomain) {
      await this.domainProvider.removeDomain(tenant.customDomain);
    }
    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { customDomain: null, domainVerified: false },
    });
  }

  // Public, unauthenticated — feeds the platform's sitemap.ts. Excludes
  // tenants on a verified custom domain: their canonical home is now that
  // domain, which generates its own scoped sitemap, so listing them here
  // too would just be duplicate/non-canonical content.
  async listPublicDirectory(): Promise<Tenant[]> {
    const tenants = await this.prisma.tenant.findMany({
      where: {
        NOT: {
          AND: [{ customDomain: { not: null } }, { domainVerified: true }],
        },
      },
    });
    return tenants as unknown as Tenant[];
  }

  async findByCustomDomain(host: string): Promise<{ slug: string }> {
    const tenant = await this.prisma.tenant.findFirst({
      where: { customDomain: host.toLowerCase(), domainVerified: true },
      select: { slug: true },
    });
    if (!tenant)
      throw new NotFoundException(`No verified store for host "${host}"`);
    return tenant;
  }
}

export const SOCIAL_NETWORKS = [
  'instagram',
  'tiktok',
  'facebook',
  'x',
] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

const SOCIAL_HOSTS: Record<SocialNetwork, RegExp> = {
  instagram: /(^|\.)instagram\.com$/,
  tiktok: /(^|\.)tiktok\.com$/,
  facebook: /(^|\.)(facebook|fb)\.com$/,
  x: /(^|\.)(x|twitter)\.com$/,
};

/**
 * Turns whatever the owner pasted — "@facinated", "facinated",
 * "https://www.instagram.com/facinated/?hl=en", "tiktok.com/@facinated" —
 * into the bare handle. Blank removes the link.
 */
export function normalizeSocialLinks(
  input: Partial<Record<SocialNetwork, string | null>>,
): Partial<Record<SocialNetwork, string>> {
  const out: Partial<Record<SocialNetwork, string>> = {};
  for (const network of SOCIAL_NETWORKS) {
    const raw = input[network]?.trim();
    if (!raw) continue;
    let handle = raw;
    if (/[./]/.test(raw) && !/^@?[\w.]+$/.test(raw)) {
      let url: URL;
      try {
        url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      } catch {
        throw new BadRequestException(
          `That ${label(network)} link doesn't look right.`,
        );
      }
      if (!SOCIAL_HOSTS[network].test(url.hostname.toLowerCase())) {
        throw new BadRequestException(`That link isn't for ${label(network)}.`);
      }
      const first = url.pathname.split('/').filter(Boolean)[0] ?? '';
      handle =
        first === 'profile.php' ? (url.searchParams.get('id') ?? '') : first;
    }
    handle = handle.replace(/^@/, '');
    if (!/^[\w.]{1,60}$/.test(handle)) {
      throw new BadRequestException(
        `That ${label(network)} username doesn't look right.`,
      );
    }
    out[network] = handle;
  }
  return out;
}

function label(network: SocialNetwork) {
  return {
    instagram: 'Instagram',
    tiktok: 'TikTok',
    facebook: 'Facebook',
    x: 'X',
  }[network];
}

/** A string field from a request body: undefined if absent, else checked. */
function text(value: unknown, label: string, max: number): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new BadRequestException(`${label} must be text.`);
  }
  if (value.length > max) {
    throw new BadRequestException(
      `${label} must be ${max} characters or fewer.`,
    );
  }
  return value;
}

function bool(value: unknown): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') {
    throw new BadRequestException('Expected true or false.');
  }
  return value;
}

export const POLICY_KINDS = ['delivery', 'privacy', 'terms'] as const;
export type PolicyKind = (typeof POLICY_KINDS)[number];
const MAX_POLICY_LENGTH = 20_000;
