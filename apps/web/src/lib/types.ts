export type Role = "OWNER" | "MANAGER" | "STAFF";

export interface Space {
  tenantId: string;
  name: string;
  slug: string;
  role: Role;
  pending: boolean;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "MODIFIED"
  | "CANCELLED"
  | "COMPLETED";

export type ThemeTemplate = "FASHION" | "GENERAL" | "CLEAN" | "BOLD" | "LUXE";

export type CollectionType = "STANDARD" | "PREORDER";
export type OrderType = "STANDARD" | "PREORDER";
export type DepositType = "FULL" | "PERCENTAGE";

export type AffiliateStatus = "PENDING" | "ACTIVE" | "DECLINED" | "TERMINATED";
export type AffiliateCapType = "FIXED" | "PERCENTAGE";
export type OrderSource = "DIRECT" | "AFFILIATE";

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
  /** Handles only, e.g. { instagram: "facinated" }. Shown in the storefront footer. */
  socialLinks?: Partial<Record<"instagram" | "tiktok" | "facebook" | "x", string>>;
  /** Search & sharing for the home page; blank = name / taglines / logo. */
  seoTitle?: string;
  seoDescription?: string;
  shareImage?: string | null;
  /** The shop's own Delivery, Privacy and Terms pages, as plain text. */
  policies?: Partial<Record<"delivery" | "privacy" | "terms", string>>;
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
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
  suspended: boolean;
  suspendedReason: string | null;
  plan: PlanTier;
  planUpdatedAt: string | null;
}

export type PlanTier = "FREE" | "GROWTH" | "PRO";

export type VerificationStatus = "NONE" | "PENDING" | "VERIFIED" | "REJECTED";

export interface VerificationStatusResult {
  status: VerificationStatus;
  legalName?: string;
  ghanaCardNumber?: string;
  rejectionReason?: string | null;
  submittedAt?: string;
  reviewedAt?: string | null;
}

export interface DnsInstruction {
  type: "A" | "CNAME";
  host: string;
  value: string;
}

export interface DomainStatus {
  domain: string | null;
  verified: boolean;
  instructions: DnsInstruction[];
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

export interface MediaAsset {
  id: string;
  tenantId: string;
  url: string;
  thumbUrl: string;
  width: number;
  height: number;
  bytes: number;
  title: string | null;
  tags: string[];
  altText: string;
  // Optional focus point (% from left/top) — which part of the photo shows
  // in cropped frames. Null = never set (top-anchored).
  focusX: number | null;
  focusY: number | null;
  createdAt: string;
}

export interface MediaPage {
  items: MediaAsset[];
  nextCursor: string | null;
}

// Somewhere a photo is currently shown — in-use photos can't be bulk deleted.
export type MediaUsage =
  | { kind: "product"; id: string; title: string }
  | { kind: "collection"; id: string; title: string }
  | { kind: "story" }
  | { kind: "logo" }
  | { kind: "drop" };

// Photo Drop — the team's no-login photo link. Items aren't in the gallery
// until the admin sends them there or turns them into products.
export interface DropPhoto {
  id: string;
  url: string;
  thumbUrl: string;
  // Focus point (% from left/top) — suggested on upload, or the gallery
  // photo's own focus. Null = top-anchored.
  focusX: number | null;
  focusY: number | null;
}

export interface DropItem {
  id: string;
  title: string;
  price: number | null;
  sizes: string[];
  colors: string[];
  // Marked by the team: the product isn't available, so no details needed.
  unavailable: boolean;
  createdAt: string;
  photos: DropPhoto[];
}

export interface DropItemInput {
  title?: string;
  price?: number | null;
  sizes?: string[];
  colors?: string[];
  unavailable?: boolean;
}

export interface PhotoDropPublic {
  shop: { name: string; logoUrl: string | null; themeTokens: ThemeTokens };
  items: DropItem[];
}

export interface PhotoDropLink {
  token: string | null;
  enabled: boolean;
}

export interface PhotoDropAdmin extends PhotoDropLink {
  items: DropItem[];
}

// Product sheet — the no-login team link for suggesting product edits and
// new products. Money is in pesewas.
export interface SheetChanges {
  title?: string;
  description?: string;
  price?: number;
  discountPrice?: number | null;
  stock?: number;
  trackStock?: boolean;
  sizes?: string[];
  colors?: string[];
  isActive?: boolean;
  /** New products only: gallery photo URLs. */
  images?: string[];
}

export interface SheetSuggestion {
  id: string;
  productId: string | null;
  changes: SheetChanges;
  /** The product's values when the team first changed each field. */
  base: SheetChanges;
  author: string;
  updatedAt: string;
}

export interface SheetProduct {
  id: string;
  number: number;
  title: string;
  description: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  trackStock: boolean;
  sizes: string[];
  colors: string[];
  isActive: boolean;
  images: string[];
  imageFocus: Record<string, string>;
}

export interface SheetProductRow extends SheetProduct {
  suggestion: SheetSuggestion | null;
}

export interface ProductSheetPublic {
  shop: { name: string; logoUrl: string | null; themeTokens: ThemeTokens };
  allProducts: boolean;
  newProducts: SheetSuggestion[];
}

export interface SheetGalleryPhoto {
  id: string;
  url: string;
  thumbUrl: string;
  title: string | null;
  focusX: number | null;
  focusY: number | null;
}

export interface ProductSheetLink {
  token: string | null;
  enabled: boolean;
}

export interface ProductSheetAdmin {
  link: ProductSheetLink & { allProducts: boolean; productIds: string[] };
  suggestions: (SheetSuggestion & { product: SheetProduct | null })[];
}

export interface BulkDeleteMediaResult {
  deleted: string[];
  skipped: { id: string; usages: MediaUsage[] }[];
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
  // May be empty — show it through productName() (lib/product-name.ts).
  title: string;
  // Per-shop product number (#1, #2, …), always set.
  number: number;
  slug: string;
  description: string;
  /** Search & sharing overrides; blank = name and description. */
  seoTitle?: string;
  seoDescription?: string;
  price: number;
  // The active sale price, only meaningful when set and lower than `price`.
  // `price` itself never changes when a discount is applied or removed.
  discountPrice: number | null;
  // The price affiliates pay when they resell this product — the source of
  // truth for how affiliates are priced whenever it's set, in place of
  // `price`. Null means "same as the regular price".
  affiliatePrice: number | null;
  // Hides this product from every affiliate, current and future — managed
  // from the product editing pane via getAffiliateProductVisibility/
  // setAffiliateProductVisibility, not this product's own update endpoint.
  hiddenFromAllAffiliates: boolean;
  sku: string;
  stock: number;
  // When false, this product is always shown/orderable as in stock —
  // `stock` stops mattering (and stops being shown) for it.
  trackStock: boolean;
  isActive: boolean;
  images: string[];
  videoUrls: string[];
  tags: string[];
  // Options the customer must pick one of before adding to cart — empty
  // means no choice to make. Stock is shared across them.
  sizes: string[];
  colors: string[];
  // image URL -> CSS object-position, for photos with a focus point set.
  imageFocus?: Record<string, string>;
  displayOrder: number;
  createdAt: string;
  preorder?: PreorderInfo | null;
  // Set only when this product is being shown on an affiliate's storefront
  // (it belongs to another shop) — `price` is already the affiliate's
  // effective price in that case.
  affiliateSource?: {
    listingId: string;
    relationshipId: string;
    ownerTenantId: string;
    ownerTenantName: string;
  } | null;
}

export interface ProductPage {
  items: Product[];
  nextCursor: string | null;
}

export interface Collection {
  id: string;
  /** Place on the storefront home page; null = after the placed ones, newest first. */
  homePosition?: number | null;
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
  // The cover photo's gallery focus as a CSS object-position, null when it
  // has none — see coverPosition() in lib/image-focus.ts.
  coverPosition?: string | null;
  // Overrides coverImage as the link-preview photo when set — an explicit
  // opt-in from the flyer generator, never automatic. Null means "use the
  // cover photo," always the default.
  unfurlImage: string | null;
  type: CollectionType;
  depositType: DepositType | null;
  depositPercentage: number | null;
  fulfillmentNote: string;
  isActive: boolean;
}

// One entry in a collection's full display order — one of the tenant's own
// products, or a resold one (by listing). Both share one position space.
export type CollectionItemRef = { productId: string } | { listingId: string };

export interface CollectionInput extends Partial<Collection> {
  itemOrder?: CollectionItemRef[];
}

export interface CollectionWithProducts extends Collection {
  products: Product[];
}

export interface CollectionPage {
  items: CollectionWithProducts[];
  nextCursor: string | null;
}

export interface PaymentMethod {
  id: string;
  tenantId: string;
  type: "MOMO" | "BANK";
  label: string;
  details: Record<string, string>;
  isEnabled: boolean;
  isPreferred: boolean;
}

export interface PlatformPaymentMethod {
  id: string;
  type: "MOMO" | "BANK";
  label: string;
  details: Record<string, string>;
  isEnabled: boolean;
  isPreferred: boolean;
}

export type UpgradeRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface UpgradeRequest {
  id: string;
  tenantId: string;
  requestedPlan: PlanTier;
  referenceNote: string;
  status: UpgradeRequestStatus;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface OrderItem {
  productId: string;
  title: string;
  quantity: number;
  priceAtOrder: number;
  // The option the customer picked, when the product offers sizes/colors.
  size?: string | null;
  color?: string | null;
  // Added by the API at read time (not stored): the product's current first
  // photo and its focus point. Missing if the product was deleted.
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

export interface AffiliateListingPage {
  items: AffiliateListing[];
  nextCursor: string | null;
}

export interface AffiliateEligibleProduct {
  product: Product;
  exempt: boolean;
}

// One product's visibility across every one of the owner's affiliates at
// once — the product-editing-pane counterpart to AffiliateEligibleProduct,
// which instead lists every product for one affiliate.
export interface AffiliateProductVisibility {
  hiddenFromAll: boolean;
  exemptRelationshipIds: string[];
}

export interface AffiliateTenantRef {
  id: string;
  name: string;
  slug: string;
}

export interface AffiliatePublicSummary {
  sellsFor: AffiliateTenantRef[];
  resoldBy: AffiliateTenantRef[];
}

export type ContentBlockType = "TEXT" | "VIDEO" | "PHOTOS";

export interface ContentBlock {
  id: string;
  tenantId: string;
  type: ContentBlockType;
  heading?: string;
  body?: string;
  videoUrl?: string;
  caption?: string;
  imageUrls?: string[];
  // Read-only, from the API: image URL -> CSS object-position for photos
  // with a gallery focus point.
  imageFocus?: Record<string, string>;
}
