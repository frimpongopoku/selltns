export type Role = 'OWNER' | 'MANAGER' | 'STAFF';

export type OrderStatus =
  'PENDING' | 'CONFIRMED' | 'MODIFIED' | 'CANCELLED' | 'COMPLETED';

export type CollectionType = 'STANDARD' | 'PREORDER';
export type OrderType = 'STANDARD' | 'PREORDER';
export type DepositType = 'FULL' | 'PERCENTAGE';

export type AffiliateStatus = 'PENDING' | 'ACTIVE' | 'DECLINED' | 'TERMINATED';
export type AffiliateCapType = 'FIXED' | 'PERCENTAGE';
export type OrderSource = 'DIRECT' | 'AFFILIATE';

export type ThemeTemplate = 'FASHION' | 'GENERAL' | 'CLEAN' | 'BOLD' | 'LUXE';

export interface ThemeTokens {
  template: ThemeTemplate;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
  fontHeading: string;
  fontBody: string;
  radius: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  customDomain: string | null;
  domainVerified: boolean;
  phoneNumber: string | null;
  whatsappNumber: string | null;
  ownerDisplayName: string;
  ownerTitle: string;
  ownerBio: string;
  ownerInfoVisible: boolean;
  contactEmail: string | null;
  contactSectionVisible: boolean;
  bespokeRequestsEnabled: boolean;
  affiliateDisclosureVisible: boolean;
  heroTagline: string;
  footerTagline: string;
  themeTokens: ThemeTokens;
  createdAt: string;
  verificationStatus: 'NONE' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  verifiedAt: string | null;
  suspended: boolean;
  suspendedAt: string | null;
  suspendedReason: string | null;
  plan: 'FREE' | 'GROWTH' | 'PRO';
  planUpdatedAt: string | null;
}

export interface TeamMember {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: Role;
  invitedAt: string;
  acceptedAt: string | null;
}

export interface PreorderInfo {
  collectionId: string;
  collectionTitle: string;
  depositType: DepositType;
  depositPercentage: number | null;
  fulfillmentNote: string;
}

export interface Product {
  id: string;
  tenantId: string;
  // May be empty — see productLabel() for what to show instead.
  title: string;
  // Per-shop product number (#1, #2, …).
  number: number;
  slug: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  price: number;
  // A discounted "sale" price — only ever meaningful when set and lower than
  // `price`. `price` itself never changes when a discount is applied, so
  // removing the discount is just clearing this back to null. See
  // ProductsService/products.utils#discountedPrice for the derived charge
  // amount, computed at every call site that actually charges a customer.
  discountPrice: number | null;
  // The price affiliates pay when they resell this product — the source of
  // truth for AffiliatesService's cap/markup math whenever it's set, in
  // place of `price`. Null means "same as the regular price". Never carried
  // onto an affiliate's own storefront/listing view — see AffiliatesService.
  affiliatePrice: number | null;
  // Hides this product from every affiliate, current and future — see
  // AffiliatesService.setProductVisibility/accept. Hiding from only some
  // affiliates is a per-relationship AffiliateProductExemption instead.
  hiddenFromAllAffiliates: boolean;
  sku: string;
  stock: number;
  // When false, the storefront always treats this product as in stock —
  // `stock` stops mattering (and stops being shown) for it.
  trackStock: boolean;
  isActive: boolean;
  images: string[];
  videoUrls: string[];
  tags: string[];
  // Options the customer must pick one of before ordering — empty means no
  // choice to make. Stock is shared across them.
  sizes: string[];
  colors: string[];
  // image URL -> CSS object-position, for photos with a focus point set.
  imageFocus?: Record<string, string>;
  displayOrder: number;
  createdAt: string;
  preorder?: PreorderInfo | null;
  // Set only when this product is being shown on an affiliate's storefront —
  // `price` above is already the affiliate's effective (marked-up) price in
  // that case; `tenantId` stays the owner's, since that's who actually owns
  // and fulfills the product. See AffiliatesService/ProductsService merge.
  affiliateSource?: {
    listingId: string;
    relationshipId: string;
    ownerTenantId: string;
    ownerTenantName: string;
  } | null;
}

export interface Collection {
  id: string;
  tenantId: string;
  title: string;
  slug: string;
  description: string;
  themeOverride: ThemeTokens | null;
  seoTitle: string;
  seoDescription: string;
  productIds: string[];
  tags: string[];
  coverImage: string;
  // Overrides coverImage as the link-preview photo when set — null means
  // "use the cover photo," which is always the default.
  unfurlImage: string | null;
  type: CollectionType;
  depositType: DepositType | null;
  depositPercentage: number | null;
  fulfillmentNote: string;
  isActive: boolean;
}

// One entry in a collection's full display order, sent on create/update —
// either one of the tenant's own products or one of its affiliate items
// (identified by listing, since that's what AffiliateCollectionItem keys
// on). Both kinds share one position space, so they can be interleaved.
export type CollectionItemRef = { productId: string } | { listingId: string };

export interface CollectionInput extends Partial<Collection> {
  itemOrder?: CollectionItemRef[];
}

export interface PaymentMethod {
  id: string;
  tenantId: string;
  type: 'MOMO' | 'BANK';
  label: string;
  details: Record<string, string>;
  isEnabled: boolean;
  isPreferred: boolean;
}

export interface OrderItem {
  productId: string;
  title: string;
  quantity: number;
  priceAtOrder: number;
  // The option the customer picked, when the product offers sizes/colors.
  size?: string | null;
  color?: string | null;
  // Read-time only (not stored): the product's current first photo and its
  // focus point, added by OrdersService.withItemImages.
  image?: string | null;
  imageFocus?: string | null;
}

export interface Order {
  id: string;
  tenantId: string;
  customerName: string;
  customerContact: string;
  customerEmail: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  trackingToken: string;
  paymentReference: string;
  createdAt: string;
  confirmedAt: string | null;
  completedAt: string | null;
  seenByAdminAt: string | null;
  stockDeducted: boolean;
  history: { status: OrderStatus; note: string; at: string }[];
  type: OrderType;
  depositType: DepositType | null;
  depositPercentage: number | null;
  depositAmount: number | null;
  balanceAmount: number | null;
  balancePaid: boolean;
  balancePaidAt: string | null;
  balanceRequestedAt: string | null;
  whatsappNumber: string | null;
  deliveryAddress: string | null;
  preorderCollectionId: string | null;
  source: OrderSource;
  affiliateTenantId: string | null;
  originatingOrderId: string | null;
}

export interface AffiliateRelationship {
  id: string;
  ownerTenantId: string;
  affiliateTenantId: string;
  status: AffiliateStatus;
  capType: AffiliateCapType;
  capValue: number;
  invitedAt: string;
  invitedByUserId: string;
  respondedAt: string | null;
  respondedByUserId: string | null;
  terminatedAt: string | null;
  terminatedByUserId: string | null;
  history: { event: string; note: string; at: string }[];
  createdAt: string;
  updatedAt: string;
  ownerTenant: { id: string; name: string; slug: string } | null;
  affiliateTenant: { id: string; name: string; slug: string } | null;
}

export interface AffiliateListing {
  id: string;
  relationshipId: string;
  productId: string;
  priceOverride: number | null;
  isActive: boolean;
  displayOrder: number;
  product: Product | null;
  ownerPrice: number;
  effectivePrice: number;
  capCeiling: number;
  ownerTenant: { id: string; name: string; slug: string };
}

export interface AffiliateEligibleProduct {
  product: Product;
  exempt: boolean;
}

export type ContentBlockType = 'TEXT' | 'VIDEO' | 'PHOTOS';

export interface ContentBlock {
  id: string;
  tenantId: string;
  type: ContentBlockType;
  heading?: string;
  body?: string;
  videoUrl?: string;
  caption?: string;
  imageUrls?: string[];
  // Read-only: image URL -> CSS object-position for photos with a gallery
  // focus point, added by StoryService.findAll and never stored.
  imageFocus?: Record<string, string>;
}
