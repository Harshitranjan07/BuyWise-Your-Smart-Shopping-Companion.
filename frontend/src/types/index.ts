export type RetailerSlug =
  | 'amazon'
  | 'flipkart'
  | 'myntra'
  | 'croma'
  | 'reliance-digital'
  | 'tatacliq';

export type AvailabilityStatus = 'in_stock' | 'out_of_stock' | 'limited' | 'unknown';
export type DataSource = 'live' | 'demo' | 'live_lookup';
export type VerificationStatus = 'verified' | 'unverified';
export type LinkType = 'verified_direct' | 'store_search';

export interface RetailerInfo {
  slug: RetailerSlug;
  name: string;
  domain: string;
  status: 'live' | 'demo' | 'unavailable';
  missingCredentials: string[];
  returnPolicySummary: string | null;
}

export interface ProductSpecs {
  storage?: string;
  ram?: string;
  color?: string;
  size?: string;
  material?: string;
  display?: string;
  processor?: string;
  battery?: string;
  connectivity?: string;
  [key: string]: string | undefined;
}

export interface NormalizedListing {
  productId: string;
  canonicalProductId: string;
  title: string;
  productTitle: string;
  brand: string;
  model: string;
  categorySlug: string;
  variant: string;
  variantKey: string;
  specs: ProductSpecs;
  price: number | null;
  originalPrice: number | null;
  discountPercentage: number | null;
  currency: 'INR';
  retailer: string;
  retailerSlug: RetailerSlug;
  productUrl: string | null;
  linkType: LinkType;
  imageUrl: string | null;
  availability: AvailabilityStatus;
  rating: number | null;
  reviewCount: number | null;
  deliveryInfo: string | null;
  deliveryCharge: number | null;
  returnPolicy: string | null;
  source: DataSource;
  verificationStatus: VerificationStatus;
  lastVerified: string | null;
  lastUpdated: string | null;
  linkMessage: string | null;
}

export interface CanonicalProduct {
  id: string;
  slug: string;
  title: string;
  brand: string;
  model: string;
  categorySlug: string;
  variant: string;
  variantKey: string;
  specs: ProductSpecs;
  imageUrl: string | null;
  description: string;
  listings: NormalizedListing[];
  lowestPrice: number | null;
  highestPrice: number | null;
  bestRetailer: string | null;
  bestRetailerSlug: RetailerSlug | null;
  priceSpread: number;
  maxSavingsPercent: number;
  hasLiveListings: boolean;
  hasDemoListings: boolean;
  hasVerifiedPurchaseLink: boolean;
  lastUpdated: string | null;
}

export interface UniversalStoreLink {
  retailer: string;
  retailerSlug: RetailerSlug;
  domain: string;
  shopUrl: string;
}

export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
  popularBrands: string[];
}

export interface PriceObservation {
  id: string;
  productId: string;
  retailerSlug: RetailerSlug;
  price: number;
  originalPrice: number | null;
  currency: 'INR';
  source: DataSource;
  observedAt: string;
}

export interface PriceHistoryResponse {
  productId: string;
  days: number;
  hasEnoughData: boolean;
  message: string | null;
  observations: PriceObservation[];
  stats: {
    currentPrice: number;
    highestPrice: number;
    lowestPrice: number;
    averagePrice: number;
  } | null;
}

export interface AiRecommendationResult {
  productId: string;
  productTitle: string;
  variant: string;
  mode: 'llm' | 'deterministic_fallback';
  dataSourceNotice: string;
  bestOverallDeal: {
    retailer: string;
    retailerSlug: RetailerSlug;
    price: number;
    savingsVsNext: number;
    productUrl: string | null;
    linkType: LinkType;
    verificationStatus: VerificationStatus;
    source: DataSource;
  } | null;
  lowestPriceDeal: {
    retailer: string;
    price: number;
    source: DataSource;
  } | null;
  bestValueForMoney: string;
  explanation: string;
  considerations: string[];
  missingDataNotices: string[];
}

export interface PriceAlert {
  id: string;
  userId: string;
  productId: string;
  productTitle: string;
  productVariant: string;
  productImage: string | null;
  targetPrice: number;
  currentPrice: number | null;
  retailerSlug: RetailerSlug | null;
  status: 'active' | 'paused' | 'triggered';
  triggeredAt: string | null;
  lastCheckedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  productTitle: string;
  productBrand: string;
  productVariant: string;
  productImage: string | null;
  retailerSlug: RetailerSlug | null;
  savedPrice: number | null;
  currentPrice?: number | null;
  priceDelta?: number;
  bestRetailer?: string | null;
  bestUrl?: string | null;
  productUrl: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  alertId: string | null;
  type: 'price_drop' | 'system' | 'alert_created';
  title: string;
  message: string;
  productId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  emailNotifications: boolean;
  inAppNotifications: boolean;
  preferredCurrency: 'INR';
  createdAt: string;
  updatedAt: string;
}

export interface MonitorStatus {
  running: boolean;
  cronExpression: string;
  intervalMinutes: number;
  lastRunAt: string | null;
  lastCheckedAlertsCount: number;
  lastTriggeredCount: number;
  emailConfigured: boolean;
}
