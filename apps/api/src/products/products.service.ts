import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../common/slugify';
import { normalizeTags } from '../common/normalize-tags';
import { imageFocusFor } from '../common/image-focus';
import { decodeCursor, encodeCursor } from './products.utils';
import {
  MAX_OPTION_LENGTH,
  MAX_OPTIONS_PER_PRODUCT,
  MAX_TAG_LENGTH,
  MAX_BULK_EDIT_PRODUCTS,
  MAX_BULK_TITLE_LENGTH,
  MAX_BULK_DESCRIPTION_LENGTH,
  MAX_TAGS_PER_PRODUCT,
  MAX_VIDEOS_PER_PRODUCT,
  PRODUCTS_PAGE_SIZE,
  PRODUCTS_PAGE_SIZE_MAX,
} from './products.constants';
import type { Product, PreorderInfo } from '../common/types';
import {
  SEO_DESCRIPTION_MAX,
  SEO_TITLE_MAX,
  seoText,
} from '../common/seo-text';
import { attachPreorderInfo } from '../common/preorder-info';
import type { Product as PrismaProduct } from '@prisma/client';
import { AffiliatesService } from '../affiliates/affiliates.service';
import { productLabel } from '../common/product-label';

export interface FindAllPaginatedParams {
  cursor?: string;
  limit?: number;
  q?: string;
  status?: 'active' | 'inactive' | 'all';
  tag?: string;
  // Only these products (the product sheet's chosen set).
  ids?: string[];
}

export type ProductWithPreorder = PrismaProduct & {
  preorder: PreorderInfo | null;
};

// One row of a bulk edit — only the fields the bulk editor can change.
// Anything left out of a row stays as it is.
export interface BulkProductEdit {
  id: string;
  title?: string;
  description?: string;
  tags?: string[];
  stock?: number;
  trackStock?: boolean;
  price?: number;
  discountPrice?: number | null;
  affiliatePrice?: number | null;
  sizes?: string[];
  colors?: string[];
  isActive?: boolean;
}

export interface FindAllPaginatedResult {
  items: ProductWithPreorder[];
  nextCursor: string | null;
}

function tagsOf(input: Partial<Product>) {
  return normalizeTags(input.tags, {
    maxTags: MAX_TAGS_PER_PRODUCT,
    maxTagLength: MAX_TAG_LENGTH,
    noun: 'product',
  });
}

// Sizes/colors keep the vendor's casing ("XL", "Navy Blue") — unlike tags,
// they're shown to customers as typed — but are deduped case-insensitively.
export function optionsOf(raw: unknown, noun: 'sizes' | 'colors'): string[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    throw new BadRequestException(`${noun} must be an array of strings.`);
  }
  const seen = new Set<string>();
  const options: string[] = [];
  for (const value of raw) {
    if (typeof value !== 'string') continue;
    const option = value.trim();
    if (!option || seen.has(option.toLowerCase())) continue;
    if (option.length > MAX_OPTION_LENGTH) {
      throw new BadRequestException(
        `Each of a product's ${noun} must be ${MAX_OPTION_LENGTH} characters or fewer.`,
      );
    }
    seen.add(option.toLowerCase());
    options.push(option);
  }
  if (options.length > MAX_OPTIONS_PER_PRODUCT) {
    throw new BadRequestException(
      `A product can have at most ${MAX_OPTIONS_PER_PRODUCT} ${noun}.`,
    );
  }
  return options;
}

// Only YouTube/TikTok links are accepted — the storefront only knows how to
// embed those two. Trusting the client's own validation isn't enough since
// this is a public write endpoint.
const SUPPORTED_VIDEO_HOSTS = [
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'tiktok.com',
  'www.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
];

// Resolves the discount price to persist. `requested` is `input.discountPrice`
// from the caller: `undefined` means "not touched by this request" (keep
// what's there), `null` means "remove the discount". A requested value is
// validated against `finalPrice` (the price this same update leaves the
// product at). An untouched discount that a price change has left stale
// (no longer lower than the new price) is silently cleared — the sale is
// over the moment there's nothing left to discount from.
function wholeNumber(value: unknown, label: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new BadRequestException(
      `${label} must be a whole number, 0 or more.`,
    );
  }
  return value;
}

function flag(value: unknown, label: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') {
    throw new BadRequestException(`${label} must be true or false.`);
  }
  return value;
}

// A price that can be cleared with null (sale/affiliate price), otherwise a
// whole number above 0.
function optionalPrice(
  value: unknown,
  label: string,
): number | null | undefined {
  if (value === null) return null;
  const n = wholeNumber(value, label);
  if (n === 0) throw new BadRequestException(`${label} must be more than 0.`);
  return n;
}

function bulkEditOf(row: unknown): BulkProductEdit {
  if (typeof row !== 'object' || row === null) {
    throw new BadRequestException('Each edit must be an object.');
  }
  const r = row as Record<string, unknown>;
  if (typeof r.id !== 'string' || r.id === '') {
    throw new BadRequestException('Each edit needs a product id.');
  }
  const discountPrice = optionalPrice(r.discountPrice, 'Sale price');
  const affiliatePrice = optionalPrice(r.affiliatePrice, 'Affiliate price');
  let title: string | undefined;
  if (r.title !== undefined) {
    // Blank is fine — the product is then called by its number.
    if (typeof r.title !== 'string') {
      throw new BadRequestException('Names must be text.');
    }
    title = r.title.trim();
    if (title.length > MAX_BULK_TITLE_LENGTH) {
      throw new BadRequestException(
        `Names must be ${MAX_BULK_TITLE_LENGTH} characters or fewer.`,
      );
    }
  }
  let description: string | undefined;
  if (r.description !== undefined) {
    if (typeof r.description !== 'string') {
      throw new BadRequestException('Descriptions must be text.');
    }
    description = r.description.trim();
    if (description.length > MAX_BULK_DESCRIPTION_LENGTH) {
      throw new BadRequestException(
        `Descriptions must be ${MAX_BULK_DESCRIPTION_LENGTH.toLocaleString('en')} characters or fewer.`,
      );
    }
  }
  return {
    id: r.id,
    // Renaming keeps the product's link (slug) — see update().
    title,
    description,
    // Normalised (lowercased, deduped) and checked here, before anything is
    // saved, so one bad row can't leave a bulk edit half applied.
    tags:
      r.tags === undefined
        ? undefined
        : normalizeTags(r.tags, {
            maxTags: MAX_TAGS_PER_PRODUCT,
            maxTagLength: MAX_TAG_LENGTH,
            noun: 'product',
          }),
    stock: wholeNumber(r.stock, 'Stock'),
    trackStock: flag(r.trackStock, 'Track stock'),
    price: wholeNumber(r.price, 'Price'),
    discountPrice,
    affiliatePrice,
    // Checked in full (count, length, duplicates) by update().
    sizes: r.sizes === undefined ? undefined : optionsOf(r.sizes, 'sizes'),
    colors: r.colors === undefined ? undefined : optionsOf(r.colors, 'colors'),
    isActive: flag(r.isActive, 'Live'),
  };
}

function resolveDiscountPrice(
  requested: number | null | undefined,
  finalPrice: number,
  existing: number | null,
): number | null {
  if (requested !== undefined) {
    if (requested === null) return null;
    if (!Number.isInteger(requested) || requested <= 0) {
      throw new BadRequestException('Discount price must be more than 0.');
    }
    if (requested >= finalPrice) {
      throw new BadRequestException(
        "Discount price must be lower than the product's price.",
      );
    }
    return requested;
  }
  return existing != null && existing >= finalPrice ? null : existing;
}

// Same shape as resolveDiscountPrice above, for the price affiliates pay
// instead of the regular price — see AffiliatesService for how it feeds
// into the cap/markup math.
function resolveAffiliatePrice(
  requested: number | null | undefined,
  finalPrice: number,
  existing: number | null,
): number | null {
  if (requested !== undefined) {
    if (requested === null) return null;
    if (!Number.isInteger(requested) || requested <= 0) {
      throw new BadRequestException('Affiliate price must be more than 0.');
    }
    if (requested >= finalPrice) {
      throw new BadRequestException(
        "Affiliate price must be lower than the product's price.",
      );
    }
    return requested;
  }
  return existing != null && existing >= finalPrice ? null : existing;
}

function videoUrlsOf(input: Partial<Product>): string[] {
  const raw = input.videoUrls ?? [];
  const valid = raw.filter((url) => {
    try {
      return SUPPORTED_VIDEO_HOSTS.includes(new URL(url).hostname);
    } catch {
      return false;
    }
  });
  return [...new Set(valid)].slice(0, MAX_VIDEOS_PER_PRODUCT);
}

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly affiliatesService: AffiliatesService,
  ) {}

  async findAll(tenantId: string): Promise<ProductWithPreorder[]> {
    const products = await this.prisma.product.findMany({
      where: { tenantId },
      orderBy: { displayOrder: 'asc' },
    });
    return attachPreorderInfo(this.prisma, tenantId, products);
  }

  // The storefront's variant of findAll: this tenant's own products, plus
  // any active affiliate-listed products from shops that made this tenant
  // an affiliate — merged into one list, same shape either way. Only used
  // for public storefront reads (see ProductsController's includeAffiliate
  // flag) — the admin product-management table stays native-only, since a
  // resold product isn't something this tenant can edit or delete.
  async findAllForStorefront(tenantId: string): Promise<Product[]> {
    const [native, affiliateProducts] = await Promise.all([
      this.findAll(tenantId),
      this.affiliatesService.getActiveListingsForAffiliateTenant(tenantId),
    ]);
    const nativeAsProducts: Product[] = native.map((p) => ({
      id: p.id,
      tenantId: p.tenantId,
      title: p.title,
      number: p.number,
      slug: p.slug,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice,
      // Never shown on a public storefront — see AffiliatesService, which is
      // the only place this feeds into a price.
      affiliatePrice: null,
      hiddenFromAllAffiliates: p.hiddenFromAllAffiliates,
      sku: p.sku,
      stock: p.stock,
      trackStock: p.trackStock,
      isActive: p.isActive,
      images: p.images,
      videoUrls: p.videoUrls,
      tags: p.tags,
      sizes: p.sizes,
      colors: p.colors,
      imageFocus: p.imageFocus as Record<string, string>,
      displayOrder: p.displayOrder,
      createdAt: p.createdAt.toISOString(),
      preorder: p.preorder,
    }));
    // Deliberately not a shared sort by displayOrder — that field is two
    // unrelated namespaces (this tenant's own manual ordering vs. whatever
    // the affiliate-listing row happens to carry, itself copied from the
    // OWNER's displayOrder in getActiveListingsForAffiliateTenant). Sorting
    // across both let a low owner-side number jump an affiliate item ahead
    // of this tenant's own manually-ordered catalog. Native products keep
    // their own order (already sorted by findAll), affiliate items always
    // follow, in their own relative order.
    return [...nativeAsProducts, ...affiliateProducts];
  }

  // Public product-detail fallback for a productId that isn't native to
  // `tenantId` — i.e. it's an owner's product being shown on an affiliate's
  // storefront. Kept separate from findOne() (native-only) so callers that
  // need to know whether a lookup was a real hit (OrdersService.create) can
  // still tell the two apart.
  async findAffiliateListedProduct(
    productId: string,
    affiliateTenantId: string,
  ): Promise<Product | null> {
    const resolved = await this.affiliatesService.resolveOrderableListing(
      productId,
      affiliateTenantId,
    );
    if (!resolved) return null;
    return {
      ...resolved.product,
      price: resolved.effectivePrice,
      affiliateSource: {
        listingId: resolved.listingId,
        relationshipId: resolved.relationship.id,
        ownerTenantId: resolved.relationship.ownerTenantId,
        ownerTenantName: resolved.relationship.ownerTenant?.name ?? '',
      },
    };
  }

  async findAllPaginated(
    tenantId: string,
    params: FindAllPaginatedParams,
  ): Promise<FindAllPaginatedResult> {
    const limit = Math.min(
      Math.max(params.limit ?? PRODUCTS_PAGE_SIZE, 1),
      PRODUCTS_PAGE_SIZE_MAX,
    );
    const cursor = decodeCursor(params.cursor);
    const q = params.q?.trim();

    // "42" or "#42" also finds product number 42.
    const asNumber = /^#?\d{1,9}$/.test(q ?? '')
      ? Number(q!.replace('#', ''))
      : null;
    const numberClause =
      asNumber !== null ? Prisma.sql`OR number = ${asNumber}` : Prisma.empty;
    const searchClause = q
      ? Prisma.sql`AND (title ILIKE ${'%' + q + '%'} OR EXISTS (SELECT 1 FROM unnest(tags) AS tag WHERE tag ILIKE ${'%' + q + '%'}) ${numberClause})`
      : Prisma.empty;
    const statusClause =
      params.status === 'active'
        ? Prisma.sql`AND is_active = true`
        : params.status === 'inactive'
          ? Prisma.sql`AND is_active = false`
          : Prisma.empty;
    const tagClause = params.tag
      ? Prisma.sql`AND ${params.tag} = ANY(tags)`
      : Prisma.empty;
    const cursorClause = cursor
      ? Prisma.sql`AND (display_order, id) > (${cursor.displayOrder}, ${cursor.id})`
      : Prisma.empty;
    const idsClause = params.ids
      ? Prisma.sql`AND id = ANY(${params.ids})`
      : Prisma.empty;

    const rows = await this.prisma.$queryRaw<PrismaProduct[]>`
      SELECT id, tenant_id AS "tenantId", title, number, slug, description, price,
             discount_price AS "discountPrice", affiliate_price AS "affiliatePrice",
             hidden_from_all_affiliates AS "hiddenFromAllAffiliates",
             sku, stock, track_stock AS "trackStock",
             is_active AS "isActive", images, video_urls AS "videoUrls", tags,
             sizes, colors, image_focus AS "imageFocus",
             display_order AS "displayOrder",
             created_at AS "createdAt", updated_at AS "updatedAt"
      FROM products
      WHERE tenant_id = ${tenantId}
      ${searchClause}
      ${statusClause}
      ${tagClause}
      ${idsClause}
      ${cursorClause}
      ORDER BY display_order ASC, id ASC
      LIMIT ${limit + 1}
    `;

    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;
    const last = pageRows[pageRows.length - 1];
    const nextCursor =
      hasMore && last
        ? encodeCursor({ displayOrder: last.displayOrder, id: last.id })
        : null;
    const items = await attachPreorderInfo(this.prisma, tenantId, pageRows);

    return { items, nextCursor };
  }

  async findDistinctTags(tenantId: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ tag: string }[]>`
      SELECT DISTINCT unnest(tags) AS tag
      FROM products
      WHERE tenant_id = ${tenantId}
      ORDER BY tag ASC
    `;
    return rows.map((r) => r.tag);
  }

  async findOne(
    idOrSlug: string,
    tenantId: string,
  ): Promise<ProductWithPreorder> {
    const product = await this.prisma.product.findFirst({
      where: { tenantId, OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    });
    if (!product) throw new NotFoundException(`Product ${idOrSlug} not found`);
    const [withPreorder] = await attachPreorderInfo(this.prisma, tenantId, [
      product,
    ]);
    return withPreorder;
  }

  async create(
    input: Partial<Product> & { tenantId: string },
  ): Promise<PrismaProduct> {
    const title = (input.title ?? '').trim();
    // New products go to the top of the display order (below the current
    // minimum, which may go negative) so the most recent items come first in
    // both the admin list and the storefront.
    const minOrder = await this.prisma.product.aggregate({
      where: { tenantId: input.tenantId },
      _min: { displayOrder: true },
    });
    const price = input.price ?? 0;
    // Everything that can reject the input runs before a number is taken,
    // so a failed create doesn't burn one.
    const fields = {
      title,
      description: input.description ?? '',
      seoTitle: seoText(input.seoTitle, SEO_TITLE_MAX, 'title') ?? '',
      seoDescription:
        seoText(input.seoDescription, SEO_DESCRIPTION_MAX, 'description') ?? '',
      price,
      discountPrice: resolveDiscountPrice(input.discountPrice, price, null),
      affiliatePrice: resolveAffiliatePrice(input.affiliatePrice, price, null),
      sku: input.sku ?? '',
      stock: input.stock ?? 0,
      // New products are always in stock unless stock tracking is turned on.
      trackStock: input.trackStock ?? false,
      isActive: input.isActive ?? true,
      // Set at creation so a product meant to be hidden is never briefly
      // listed for affiliates (listings are reconciled lazily on read).
      hiddenFromAllAffiliates: input.hiddenFromAllAffiliates ?? false,
      images: input.images ?? [],
      imageFocus: await imageFocusFor(
        this.prisma,
        input.tenantId,
        input.images ?? [],
      ),
      videoUrls: videoUrlsOf(input),
      tags: tagsOf(input),
      sizes: optionsOf(input.sizes, 'sizes'),
      colors: optionsOf(input.colors, 'colors'),
      displayOrder: input.displayOrder ?? (minOrder._min.displayOrder ?? 1) - 1,
    };

    const { productNumberSeq: number } = await this.prisma.tenant.update({
      where: { id: input.tenantId },
      data: { productNumberSeq: { increment: 1 } },
      select: { productNumberSeq: true },
    });
    const slug = await this.uniqueSlug(
      input.tenantId,
      input.slug || title || `item-${number}`,
    );

    return this.prisma.product.create({
      data: { tenantId: input.tenantId, number, slug, ...fields },
    });
  }

  async update(
    id: string,
    tenantId: string,
    input: Partial<Product>,
  ): Promise<PrismaProduct> {
    const existing = await this.findOne(id, tenantId);
    // Slug is only regenerated when explicitly changed — editing the title
    // shouldn't silently break a link someone already shared.
    const slug =
      input.slug && input.slug !== existing.slug
        ? await this.uniqueSlug(tenantId, input.slug, existing.id)
        : existing.slug;

    const price = input.price ?? existing.price;
    const row = await this.prisma.product.update({
      where: { id: existing.id },
      data: {
        title: input.title !== undefined ? input.title.trim() : existing.title,
        slug,
        description: input.description ?? existing.description,
        seoTitle:
          seoText(input.seoTitle, SEO_TITLE_MAX, 'title') ?? existing.seoTitle,
        seoDescription:
          seoText(input.seoDescription, SEO_DESCRIPTION_MAX, 'description') ??
          existing.seoDescription,
        price,
        discountPrice: resolveDiscountPrice(
          input.discountPrice,
          price,
          existing.discountPrice,
        ),
        affiliatePrice: resolveAffiliatePrice(
          input.affiliatePrice,
          price,
          existing.affiliatePrice,
        ),
        sku: input.sku ?? existing.sku,
        stock: input.stock ?? existing.stock,
        trackStock: input.trackStock ?? existing.trackStock,
        isActive: input.isActive ?? existing.isActive,
        images: input.images ?? existing.images,
        ...(input.images && {
          imageFocus: await imageFocusFor(this.prisma, tenantId, input.images),
        }),
        videoUrls:
          input.videoUrls !== undefined
            ? videoUrlsOf(input)
            : existing.videoUrls,
        tags: input.tags !== undefined ? tagsOf(input) : existing.tags,
        sizes:
          input.sizes !== undefined
            ? optionsOf(input.sizes, 'sizes')
            : existing.sizes,
        colors:
          input.colors !== undefined
            ? optionsOf(input.colors, 'colors')
            : existing.colors,
        displayOrder: input.displayOrder ?? existing.displayOrder,
      },
    });

    // The affiliate base price (the custom affiliate price if one's set,
    // else the regular price) is always the source of truth for any
    // affiliate reselling this product — a change to either one that shifts
    // it must trickle down, clamping any affiliate price that would now
    // exceed its relationship's cap.
    const oldAffiliateBase = existing.affiliatePrice ?? existing.price;
    const newAffiliateBase = row.affiliatePrice ?? row.price;
    if (newAffiliateBase !== oldAffiliateBase) {
      void this.affiliatesService
        .recalculateAffiliatePricesForProduct(row.id, newAffiliateBase)
        .catch((err) =>
          this.logger.error('Failed to recalculate affiliate prices', err),
        );
    }

    return row;
  }

  // Saves many products' names, stock, prices, sizes/colors and live status at once. Every row is
  // checked before anything is written, so a bad value in row 20 doesn't
  // leave rows 1-19 saved and the rest not.
  async bulkUpdate(
    tenantId: string,
    raw: unknown,
  ): Promise<{ products: PrismaProduct[] }> {
    if (!Array.isArray(raw) || raw.length === 0) {
      throw new BadRequestException('Choose at least one product to edit.');
    }
    if (raw.length > MAX_BULK_EDIT_PRODUCTS) {
      throw new BadRequestException(
        `You can edit up to ${MAX_BULK_EDIT_PRODUCTS} products at once.`,
      );
    }
    const edits = raw.map((row) => bulkEditOf(row));
    const ids = [...new Set(edits.map((e) => e.id))];
    if (ids.length !== edits.length) {
      throw new BadRequestException('Each product can only appear once.');
    }
    const existing = await this.prisma.product.findMany({
      where: { tenantId, id: { in: ids } },
    });
    const byId = new Map(existing.map((p) => [p.id, p]));
    for (const edit of edits) {
      const product = byId.get(edit.id);
      if (!product) {
        throw new NotFoundException('One of these products no longer exists.');
      }
      const price = edit.price ?? product.price;
      const discount =
        edit.discountPrice !== undefined
          ? edit.discountPrice
          : product.discountPrice;
      const affiliate =
        edit.affiliatePrice !== undefined
          ? edit.affiliatePrice
          : product.affiliatePrice;
      if (
        edit.affiliatePrice != null &&
        affiliate != null &&
        affiliate >= price
      ) {
        throw new BadRequestException(
          `"${productLabel(product)}": the affiliate price must be lower than the price.`,
        );
      }
      if (edit.discountPrice != null && discount != null && discount >= price) {
        throw new BadRequestException(
          `"${productLabel(product)}": the sale price must be lower than the price.`,
        );
      }
    }

    const products: PrismaProduct[] = [];
    for (const { id, ...input } of edits) {
      products.push(await this.update(id, tenantId, input));
    }
    return { products };
  }

  async remove(id: string, tenantId: string): Promise<{ id: string }> {
    const existing = await this.findOne(id, tenantId);
    await this.prisma.product.delete({ where: { id: existing.id } });
    return { id: existing.id };
  }

  private async uniqueSlug(
    tenantId: string,
    base: string,
    excludeId?: string,
  ): Promise<string> {
    const root = slugify(base) || 'product';
    let candidate = root;
    let suffix = 2;
    while (
      await this.prisma.product.findFirst({
        where: {
          tenantId,
          slug: candidate,
          ...(excludeId ? { id: { not: excludeId } } : {}),
        },
        select: { id: true },
      })
    ) {
      candidate = `${root}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }
}
