export type EventCategorySlug =
  | "wedding"
  | "birthday"
  | "aqiqah"
  | "graduation"
  | "corporate";

export interface EventCategory {
  id: string;
  name: string;
  slug: EventCategorySlug;
  description: string;
}

export type TemplateTier = "free" | "premium_1" | "premium_2";

export interface TemplateFieldConfig {
  key: string;
  label: string;
  type: "text" | "textarea" | "date" | "time" | "location" | "music";
  placeholder: string;
  helperText?: string;
}

export interface InvitationTemplate {
  id: string;
  name: string;
  slug: string;
  categorySlug: EventCategorySlug;
  componentKey:
    | "botanical-ivory"
    | "forest-serif"
    | "clay-minimal"
    | "sage-garden"
    | "linen-pressed"
    | "terracotta-warm"
    | "olive-classic"
    | "emerald-heirloom"
    | "canopy-atelier"
    | "solstice-grand";
  tier: TemplateTier;
  coinSurcharge: number; // 0 for free, 5 for premium_1, 10 for premium_2
  description: string;
  badgeLabel?: "Terlaris" | "Baru";
  isActive: boolean;
  usageCount: number;
  accentHex: string;
  paperHex: string;
  defaultData: InvitationContentData;
}

export interface ScheduleItem {
  id: string;
  title: string;
  timeRange: string;
  venue: string;
  address: string;
}

export interface GalleryPlaceholderItem {
  id: string;
  caption: string;
  aspectLabel: string;
  /** URL foto opsional; data lama tanpa URL tetap kompatibel. */
  imageUrl?: string;
}

export interface InvitationContentData {
  /** URL foto sampul opsional; tidak wajib dan tidak mengubah data lama. */
  coverPhotoUrl?: string;
  hostPrimary: string;
  hostSecondary: string;
  hostParentsPrimary: string;
  hostParentsSecondary: string;
  eventTitle: string;
  greetingText: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  mapsQuery: string;
  musicTrackId: string;
  storyNote: string;
  schedules: ScheduleItem[];
  galleryItems: GalleryPlaceholderItem[];
  enableGallery: boolean;
  enableRsvp: boolean;
  enableWishes: boolean;
  enableStory: boolean;
}

export type InvitationStatus =
  | "draft"
  | "published"
  | "ended"
  | "archived"
  | "suspended";

export interface Invitation {
  id: string;
  userId: string;
  templateId: string;
  slug: string;
  title: string;
  categorySlug: EventCategorySlug;
  eventDate: string;
  status: InvitationStatus;
  publishedAt: string | null;
  expiresAt: string | null;
  paidWith: "free_quota" | "coin" | null;
  coinsSpent: number;
  viewsCount: number;
  suspendedReason?: string;
  data: InvitationContentData;
  updatedAt: string;
}

export interface RSVPItem {
  id: string;
  invitationId: string;
  guestName: string;
  attendance: "hadir" | "tidak_hadir" | "masih_ragu";
  paxCount: number;
  createdAt: string;
}

export interface WishItem {
  id: string;
  invitationId: string;
  guestName: string;
  message: string;
  isVisible: boolean;
  createdAt: string;
}

export interface CoinPackage {
  id: string;
  name: string;
  coins: number;
  priceIdr: number;
  pricePerCoinIdr: number;
  highlightLabel?: "Populer" | "Hemat";
  suitableFor: string;
  isActive: boolean;
}

export type PaymentMethod = "QRIS" | "BCA_VA" | "MANDIRI_VA" | "BRI_VA" | "GOPAY" | "OVO";

export type OrderStatus = "pending" | "paid" | "failed" | "expired" | "refunded";

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  packageId: string;
  packageName: string;
  coinsAmount: number;
  amountIdr: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  gatewayRef: string;
  webhookVerified: boolean;
  creditedToLedger: boolean;
  createdAt: string;
  paidAt: string | null;
}

export type LedgerEntryType =
  | "purchase"
  | "spend"
  | "refund"
  | "admin_adjust"
  | "bonus";

export interface CoinLedgerEntry {
  id: string;
  userId: string;
  userEmail: string;
  type: LedgerEntryType;
  delta: number; // positive or negative integer
  referenceId: string; // order_id, invitation_id, or adjustment_id
  note: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  personaRole: string;
  role: "user" | "super_admin";
  emailVerified: boolean;
  freeQuotaTotal: number;
  freeQuotaUsed: number;
  isSuspended: boolean;
  riskFlags: string[];
  createdAt: string;
}

export interface ContentReport {
  id: string;
  invitationId: string;
  invitationSlug: string;
  reporterName: string;
  reason: string;
  status: "baru" | "ditinjau" | "ditindak" | "ditolak";
  handledBy: string | null;
  handledAt: string | null;
  note: string;
  createdAt: string;
}

export interface RefundRequest {
  id: string;
  orderId: string;
  userId: string;
  userEmail: string;
  coinsToDeduct: number;
  amountIdr: number;
  reason: string;
  status: "diajukan" | "disetujui" | "ditolak";
  requestedAt: string;
  processedAt: string | null;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  target: string;
  beforeValue: string;
  afterValue: string;
  reason: string;
  ipAddress: string;
  createdAt: string;
}

export interface AppSettings {
  defaultFreeQuota: number;
  baseInvitationCoinCost: number;
  premium1CoinSurcharge: number;
  premium2CoinSurcharge: number;
  extensionCoinCost: number;
  extensionMonths: number;
  activeDaysAfterEvent: number;
  manualAdjustApprovalThreshold: number;
  maxFreeTemplatesWarningLimit: number;
  maxPhotoSizeMb: number;
  maxPhotosPerInvitation: number;
  maintenanceMode: boolean;
}

export type UIStateMode = "normal" | "loading" | "empty" | "error";
