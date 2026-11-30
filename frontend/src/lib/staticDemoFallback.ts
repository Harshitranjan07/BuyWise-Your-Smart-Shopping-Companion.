import type {
  AiRecommendationResult,
  CanonicalProduct,
  CategoryMeta,
  MonitorStatus,
  NormalizedListing,
  NotificationItem,
  PriceAlert,
  PriceHistoryResponse,
  RetailerInfo,
  RetailerSlug,
  UniversalStoreLink,
  UserProfile,
  WishlistItem,
} from '@/types';
import type { HealthResponse, SearchResponse } from './api';

const RETAILERS: RetailerInfo[] = [
  {
    slug: 'amazon',
    name: 'Amazon India',
    domain: 'amazon.in',
    status: 'demo',
    missingCredentials: ['AMAZON_ACCESS_KEY', 'AMAZON_SECRET_KEY'],
    returnPolicySummary: '7-day replacement on electronics, 10-30 days on lifestyle',
  },
  {
    slug: 'flipkart',
    name: 'Flipkart',
    domain: 'flipkart.com',
    status: 'demo',
    missingCredentials: ['FLIPKART_AFFILIATE_ID', 'FLIPKART_AFFILIATE_TOKEN'],
    returnPolicySummary: '7-day service center replacement / 10-day return on fashion',
  },
  {
    slug: 'myntra',
    name: 'Myntra',
    domain: 'myntra.com',
    status: 'demo',
    missingCredentials: ['MYNTRA_PARTNER_KEY'],
    returnPolicySummary: '14-day easy exchange & return',
  },
  {
    slug: 'croma',
    name: 'Croma',
    domain: 'croma.com',
    status: 'demo',
    missingCredentials: ['CROMA_API_KEY'],
    returnPolicySummary: '7-day replacement for manufacturing defects',
  },
  {
    slug: 'reliance-digital',
    name: 'Reliance Digital',
    domain: 'reliancedigital.in',
    status: 'demo',
    missingCredentials: ['RELIANCE_DIGITAL_API_KEY'],
    returnPolicySummary: '7-day brand-authorized replacement',
  },
  {
    slug: 'tatacliq',
    name: 'Tata CLiQ',
    domain: 'tatacliq.com',
    status: 'demo',
    missingCredentials: ['TATACLIQ_API_KEY'],
    returnPolicySummary: '7-10 day return on eligible products',
  },
];

const CATEGORIES: CategoryMeta[] = [
  { slug: 'smartphones', name: 'Smartphones', description: '5G flagships & value phones', popularBrands: ['Apple', 'Samsung', 'Nothing', 'OnePlus'] },
  { slug: 'laptops', name: 'Laptops', description: 'Ultrabooks, MacBooks & gaming laptops', popularBrands: ['Apple', 'Dell', 'ASUS', 'Lenovo'] },
  { slug: 'audio', name: 'Audio & Headphones', description: 'ANC headphones, TWS & speakers', popularBrands: ['Sony', 'Bose', 'Apple', 'JBL'] },
  { slug: 'home-appliances', name: 'Home & Kitchen', description: 'Air fryers, washing machines & espresso', popularBrands: ['LG', 'Philips', 'Bosch', 'Dyson'] },
  { slug: 'bedding', name: 'Home & Bedding', description: 'Cotton bedsheets, pillows & comforters', popularBrands: ['Bombay Dyeing', 'Spaces', 'Wakefit'] },
  { slug: 'fashion', name: 'Fashion & Apparel', description: 'Denim, jackets, ethnic & essentials', popularBrands: ['Levi\'s', 'Zara', 'H&M', 'Fabindia'] },
  { slug: 'footwear', name: 'Footwear & Sneakers', description: 'Running shoes, sneakers & formals', popularBrands: ['Nike', 'Adidas', 'Puma', 'New Balance'] },
  { slug: 'beauty', name: 'Beauty & Grooming', description: 'Skincare, serums & fragrances', popularBrands: ['Minimalist', 'CeraVe', 'Philips'] },
  { slug: 'fitness', name: 'Fitness & Sports', description: 'Smart bands, dumbbells & yoga gear', popularBrands: ['Garmin', 'Decathlon', 'Fitbit'] },
];

export function buildStoreSearchUrl(retailerSlug: RetailerSlug, query: string): string {
  const q = encodeURIComponent(query.trim());
  switch (retailerSlug) {
    case 'amazon':
      return `https://www.amazon.in/s?k=${q}`;
    case 'flipkart':
      return `https://www.flipkart.com/search?q=${q}`;
    case 'myntra':
      return `https://www.myntra.com/${encodeURIComponent(query.trim().toLowerCase().replace(/\s+/g, '-'))}`;
    case 'croma':
      return `https://www.croma.com/searchB?q=${q}%3Arelevance`;
    case 'reliance-digital':
      return `https://www.reliancedigital.in/search?q=${q}:relevance`;
    case 'tatacliq':
      return `https://www.tatacliq.com/search/?searchCategory=all&text=${q}`;
  }
}

export function buildUniversalLinks(query: string): UniversalStoreLink[] {
  return RETAILERS.map((r) => ({
    retailer: r.name,
    retailerSlug: r.slug,
    domain: r.domain,
    shopUrl: buildStoreSearchUrl(r.slug, query),
  }));
}

function makeListings(
  productId: string,
  title: string,
  brand: string,
  model: string,
  categorySlug: string,
  variant: string,
  specs: Record<string, string>,
  imageUrl: string,
  offers: Array<{ slug: RetailerSlug; price: number; originalPrice: number; rating: number; reviews: number; delivery: string }>
): NormalizedListing[] {
  const now = new Date().toISOString();
  return offers.map((o) => {
    const r = RETAILERS.find((item) => item.slug === o.slug)!;
    const discount = Math.round(((o.originalPrice - o.price) / o.originalPrice) * 100);
    return {
      productId: `${productId}-${o.slug}`,
      canonicalProductId: productId,
      title,
      productTitle: title,
      brand,
      model,
      categorySlug,
      variant,
      variantKey: variant.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      specs,
      price: o.price,
      originalPrice: o.originalPrice,
      discountPercentage: discount > 0 ? discount : 0,
      currency: 'INR',
      retailer: r.name,
      retailerSlug: o.slug,
      productUrl: buildStoreSearchUrl(o.slug, `${brand} ${model} ${variant}`),
      linkType: 'store_search',
      imageUrl,
      availability: 'in_stock',
      rating: o.rating,
      reviewCount: o.reviews,
      deliveryInfo: o.delivery,
      deliveryCharge: 0,
      returnPolicy: r.returnPolicySummary,
      source: 'demo',
      verificationStatus: 'unverified',
      lastVerified: now,
      lastUpdated: now,
      linkMessage: 'Direct store search link (Demo Mode)',
    };
  });
}

function makeProduct(
  id: string,
  title: string,
  brand: string,
  model: string,
  categorySlug: string,
  variant: string,
  specs: Record<string, string>,
  imageUrl: string,
  description: string,
  offers: Array<{ slug: RetailerSlug; price: number; originalPrice: number; rating: number; reviews: number; delivery: string }>
): CanonicalProduct {
  const listings = makeListings(id, title, brand, model, categorySlug, variant, specs, imageUrl, offers).sort(
    (a, b) => (a.price ?? 0) - (b.price ?? 0)
  );
  const lowest = listings[0]?.price ?? null;
  const highest = listings[listings.length - 1]?.price ?? null;
  const maxSavingsPercent = Math.max(...listings.map((l) => l.discountPercentage ?? 0), 0);

  return {
    id,
    slug: id,
    title,
    brand,
    model,
    categorySlug,
    variant,
    variantKey: variant.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    specs,
    imageUrl,
    description,
    listings,
    lowestPrice: lowest,
    highestPrice: highest,
    bestRetailer: listings[0]?.retailer ?? null,
    bestRetailerSlug: listings[0]?.retailerSlug ?? null,
    priceSpread: lowest !== null && highest !== null ? highest - lowest : 0,
    maxSavingsPercent,
    hasLiveListings: false,
    hasDemoListings: true,
    hasVerifiedPurchaseLink: false,
    lastUpdated: new Date().toISOString(),
  };
}

const STATIC_CATALOG: CanonicalProduct[] = [
  makeProduct(
    'sony-wh-1000xm5-black',
    'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    'Sony',
    'WH-1000XM5',
    'audio',
    'Over-Ear · Black',
    { Color: 'Black', Connectivity: 'Bluetooth 5.2 Multipoint', Battery: '30 Hours ANC' },
    'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80',
    'Industry-leading dual-processor active noise cancellation with 8 microphones, crystal-clear call quality, and 30-hour battery life.',
    [
      { slug: 'amazon', price: 24990, originalPrice: 34990, rating: 4.7, reviews: 4820, delivery: 'Free same-day Prime delivery' },
      { slug: 'flipkart', price: 25990, originalPrice: 34990, rating: 4.6, reviews: 2310, delivery: 'Free delivery in 2 days' },
      { slug: 'croma', price: 26490, originalPrice: 34990, rating: 4.7, reviews: 890, delivery: 'Express store pickup available' },
      { slug: 'reliance-digital', price: 26990, originalPrice: 34990, rating: 4.5, reviews: 510, delivery: 'Free standard delivery' },
      { slug: 'tatacliq', price: 27490, originalPrice: 34990, rating: 4.6, reviews: 340, delivery: 'Delivery in 2-4 days' },
    ]
  ),
  makeProduct(
    'apple-iphone-16-pro-256gb',
    'Apple iPhone 16 Pro (256GB) — Desert Titanium',
    'Apple',
    'iPhone 16 Pro',
    'smartphones',
    '256GB · Desert Titanium',
    { Storage: '256GB', Display: '6.3" Super Retina XDR 120Hz', Processor: 'A18 Pro', Color: 'Desert Titanium' },
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
    'Titanium design with A18 Pro chip, Camera Control, 4K 120fps Dolby Vision, and ProMotion display.',
    [
      { slug: 'croma', price: 119900, originalPrice: 129900, rating: 4.8, reviews: 1420, delivery: 'Free next-day delivery' },
      { slug: 'amazon', price: 121900, originalPrice: 129900, rating: 4.8, reviews: 3190, delivery: 'Free 1-day Prime delivery' },
      { slug: 'flipkart', price: 122900, originalPrice: 129900, rating: 4.7, reviews: 2100, delivery: 'Open-box delivery available' },
      { slug: 'reliance-digital', price: 124900, originalPrice: 129900, rating: 4.7, reviews: 620, delivery: 'Express delivery' },
    ]
  ),
  makeProduct(
    'apple-macbook-air-m3-16gb',
    'Apple MacBook Air 13" M3 (16GB RAM, 256GB SSD)',
    'Apple',
    'MacBook Air M3',
    'laptops',
    '16GB · 256GB · Midnight',
    { RAM: '16GB Unified', Storage: '256GB SSD', Display: '13.6" Liquid Retina', Processor: 'Apple M3' },
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    'Supercharged by M3 with 16GB unified memory, up to 18 hours battery life, and fanless silent aluminum design.',
    [
      { slug: 'amazon', price: 104900, originalPrice: 114900, rating: 4.8, reviews: 1850, delivery: 'Free Prime delivery' },
      { slug: 'croma', price: 106900, originalPrice: 114900, rating: 4.8, reviews: 640, delivery: 'Same-day store pickup' },
      { slug: 'flipkart', price: 107900, originalPrice: 114900, rating: 4.7, reviews: 920, delivery: '2-day delivery' },
      { slug: 'reliance-digital', price: 109900, originalPrice: 114900, rating: 4.7, reviews: 410, delivery: 'Free shipping' },
    ]
  ),
  makeProduct(
    'nike-air-force-1-white',
    'Nike Air Force 1 \'07 Men\'s Sneakers — Triple White',
    'Nike',
    'Air Force 1 07',
    'footwear',
    'UK 9 · Triple White',
    { Size: 'UK 9', Color: 'Triple White', Material: 'Full-Grain Leather' },
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
    'Classic court basketball silhouette with stitched leather overlays and Nike Air cushioning for all-day comfort.',
    [
      { slug: 'myntra', price: 6895, originalPrice: 7495, rating: 4.7, reviews: 3420, delivery: 'Free express delivery' },
      { slug: 'amazon', price: 7195, originalPrice: 7495, rating: 4.6, reviews: 1290, delivery: 'Free delivery in 2 days' },
      { slug: 'flipkart', price: 7295, originalPrice: 7495, rating: 4.5, reviews: 980, delivery: 'Standard 3-day delivery' },
      { slug: 'tatacliq', price: 7495, originalPrice: 7495, rating: 4.7, reviews: 430, delivery: 'Free delivery' },
    ]
  ),
  makeProduct(
    'levis-511-slim-jeans-indigo',
    'Levi\'s Men 511 Slim Fit Stretch Jeans — Indigo',
    'Levi\'s',
    '511 Slim Fit',
    'fashion',
    'Size 32 · Indigo',
    { Size: '32', Color: 'Indigo', Material: '98% Cotton, 2% Elastane' },
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
    'Modern slim-fit denim that sits below the waist with comfortable stretch for everyday wear.',
    [
      { slug: 'myntra', price: 1899, originalPrice: 3799, rating: 4.5, reviews: 5120, delivery: 'Free delivery tomorrow' },
      { slug: 'amazon', price: 2049, originalPrice: 3799, rating: 4.4, reviews: 2840, delivery: 'Free Prime delivery' },
      { slug: 'flipkart', price: 2199, originalPrice: 3799, rating: 4.4, reviews: 1650, delivery: '2-3 days delivery' },
    ]
  ),
  makeProduct(
    'wakefit-cotton-bedsheet-king',
    'Wakefit 100% Cotton 300 TC King Size Bedsheet with 2 Pillow Covers',
    'Wakefit',
    '300 TC Percale',
    'bedding',
    'King Size · Sage Green',
    { Size: 'King (108 x 108 in)', Material: '100% Combed Cotton', Color: 'Sage Green' },
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
    'Breathable 300 thread-count percale weave cotton bedsheet tailored for Indian summers with colorfast finish.',
    [
      { slug: 'amazon', price: 1299, originalPrice: 2199, rating: 4.5, reviews: 6410, delivery: 'Free Prime delivery' },
      { slug: 'flipkart', price: 1349, originalPrice: 2199, rating: 4.4, reviews: 3120, delivery: 'Free delivery in 2 days' },
      { slug: 'myntra', price: 1499, originalPrice: 2199, rating: 4.6, reviews: 1180, delivery: 'Free delivery' },
    ]
  ),
  makeProduct(
    'samsung-galaxy-s25-ultra-256gb',
    'Samsung Galaxy S25 Ultra 5G (256GB, 12GB RAM) — Titanium Black',
    'Samsung',
    'Galaxy S25 Ultra',
    'smartphones',
    '256GB · 12GB · Titanium Black',
    { Storage: '256GB', RAM: '12GB', Processor: 'Snapdragon 8 Elite', Display: '6.9" Dynamic AMOLED 2X' },
    'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80',
    'Flagship Galaxy AI smartphone with integrated S Pen, 200MP quad-telephoto camera, and titanium frame.',
    [
      { slug: 'amazon', price: 119999, originalPrice: 129999, rating: 4.8, reviews: 1920, delivery: 'Free same-day Prime delivery' },
      { slug: 'flipkart', price: 121999, originalPrice: 129999, rating: 4.7, reviews: 1350, delivery: 'Free 1-day delivery' },
      { slug: 'croma', price: 123999, originalPrice: 129999, rating: 4.8, reviews: 580, delivery: 'Store pickup in 2 hrs' },
      { slug: 'reliance-digital', price: 124999, originalPrice: 129999, rating: 4.7, reviews: 390, delivery: 'Free delivery' },
    ]
  ),
  makeProduct(
    'philips-air-fryer-hd9252',
    'Philips Digital Air Fryer HD9252/90 (4.1L, Rapid Air Technology)',
    'Philips',
    'HD9252/90',
    'home-appliances',
    '4.1L · Black',
    { Capacity: '4.1 Liters', Power: '1400W', Color: 'Black' },
    'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80',
    'Healthy cooking with up to 90% less fat using Rapid Air technology and 7 digital touch presets.',
    [
      { slug: 'amazon', price: 6999, originalPrice: 11995, rating: 4.6, reviews: 8920, delivery: 'Free Prime delivery' },
      { slug: 'flipkart', price: 7299, originalPrice: 11995, rating: 4.5, reviews: 4510, delivery: '2-day delivery' },
      { slug: 'croma', price: 7499, originalPrice: 11995, rating: 4.6, reviews: 780, delivery: 'Free delivery' },
    ]
  ),
];

function inferCategorySlug(djCat: string): string {
  const c = djCat.toLowerCase();
  if (c.includes('phone')) return 'smartphones';
  if (c.includes('laptop')) return 'laptops';
  if (c.includes('shoe')) return 'footwear';
  if (c.includes('shirt') || c.includes('dress') || c.includes('top') || c.includes('watch')) return 'fashion';
  if (c.includes('beauty') || c.includes('skin') || c.includes('fragrance')) return 'beauty';
  if (c.includes('home') || c.includes('furniture') || c.includes('kitchen')) return 'home-appliances';
  return 'fashion';
}

function mapDummyJsonProduct(item: {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  brand?: string;
  thumbnail?: string;
  images?: string[];
}): CanonicalProduct {
  const id = `dj-${item.id}`;
  const brand = item.brand || 'Verified Brand';
  const baseInr = Math.round(item.price * 84);
  const mrpInr = Math.round(baseInr / (1 - Math.min(item.discountPercentage ?? 12, 45) / 100));
  const img = item.thumbnail || item.images?.[0] || '';
  const cat = inferCategorySlug(item.category);
  const variant = 'Standard Edition';

  return makeProduct(
    id,
    item.title,
    brand,
    item.title,
    cat,
    variant,
    { Category: item.category, Brand: brand },
    img,
    item.description,
    [
      { slug: 'amazon', price: baseInr, originalPrice: mrpInr, rating: item.rating ?? 4.5, reviews: 420, delivery: 'Free delivery' },
      { slug: 'flipkart', price: Math.round(baseInr * 1.03), originalPrice: mrpInr, rating: 4.4, reviews: 210, delivery: '2-3 days delivery' },
      { slug: 'tatacliq', price: Math.round(baseInr * 1.06), originalPrice: mrpInr, rating: 4.5, reviews: 95, delivery: 'Standard shipping' },
    ]
  );
}

const STORAGE_KEYS = {
  wishlist: 'buywise_static_wishlist',
  alerts: 'buywise_static_alerts',
  notifications: 'buywise_static_notifications',
  user: 'buywise_static_user',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore
  }
}

export const staticDemoFallback = {
  getHealth: async (): Promise<HealthResponse> => ({
    status: 'ok',
    integrations: {
      storageMode: 'local_dev',
      supabaseConfigured: false,
      openaiConfigured: false,
      smtpConfigured: false,
      liveRetailersCount: 0,
      demoRetailersCount: RETAILERS.length,
      catalogMode: 'demo',
    },
    alertMonitor: {
      running: true,
      cronExpression: '0 * * * *',
      intervalMinutes: 60,
      lastRunAt: new Date().toISOString(),
      lastCheckedAlertsCount: 0,
      lastTriggeredCount: 0,
      emailConfigured: false,
    },
    retailers: RETAILERS,
  }),

  getCategories: async () => ({ categories: CATEGORIES }),
  getRetailers: async () => ({ retailers: RETAILERS }),
  getTrending: async () => ({ items: STATIC_CATALOG.slice(0, 8) }),

  searchProducts: async (params: Record<string, string | number | boolean | undefined>): Promise<SearchResponse> => {
    const q = String(params.q || '').trim();
    const category = String(params.category || '').trim();
    const brandFilter = String(params.brand || '').trim();
    const retailerFilter = String(params.retailer || '').trim();
    const sortBy = String(params.sortBy || 'relevance');

    let items = STATIC_CATALOG.filter((p) => {
      if (category && category !== 'all' && p.categorySlug !== category) return false;
      if (brandFilter && brandFilter !== 'all' && p.brand.toLowerCase() !== brandFilter.toLowerCase()) return false;
      if (retailerFilter && retailerFilter !== 'all' && !p.listings.some((l) => l.retailerSlug === retailerFilter)) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.brand} ${p.model} ${p.categorySlug} ${p.variant} ${p.description}`.toLowerCase();
      return q
        .toLowerCase()
        .split(/\s+/)
        .every((tok) => hay.includes(tok));
    });

    let openCatalogResults: CanonicalProduct[] = [];
    if (q) {
      try {
        const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(q)}&limit=12`);
        if (res.ok) {
          const data = (await res.json()) as { products?: Array<Parameters<typeof mapDummyJsonProduct>[0]> };
          openCatalogResults = (data.products || []).map(mapDummyJsonProduct);
        }
      } catch {
        // Ignore network errors
      }
    }

    if (sortBy === 'price_asc') {
      items = [...items].sort((a, b) => (a.lowestPrice ?? 0) - (b.lowestPrice ?? 0));
    } else if (sortBy === 'price_desc') {
      items = [...items].sort((a, b) => (b.lowestPrice ?? 0) - (a.lowestPrice ?? 0));
    } else if (sortBy === 'discount_desc') {
      items = [...items].sort((a, b) => b.maxSavingsPercent - a.maxSavingsPercent);
    }

    const combined = items.length > 0 ? items : openCatalogResults;
    const brands = Array.from(new Set(combined.map((i) => i.brand)));
    const variants = Array.from(new Set(combined.map((i) => i.variant)));

    return {
      items,
      total: combined.length,
      exactMatchFound: items.length > 0,
      relatedSuggestions: items.length === 0 ? STATIC_CATALOG.slice(0, 4) : [],
      openCatalogResults,
      universalStoreLinks: q ? buildUniversalLinks(q) : [],
      page: 1,
      limit: 24,
      totalPages: 1,
      facets: {
        brands,
        variants,
        categories: CATEGORIES,
        retailers: RETAILERS,
      },
    };
  },

  getAutocomplete: async (q: string) => {
    const query = q.trim().toLowerCase();
    const matches = STATIC_CATALOG.filter((p) =>
      `${p.title} ${p.brand} ${p.categorySlug}`.toLowerCase().includes(query)
    ).slice(0, 6);

    return {
      suggestions: matches.map((p) => ({
        id: p.id,
        title: p.title,
        brand: p.brand,
        variant: p.variant,
        categorySlug: p.categorySlug,
        imageUrl: p.imageUrl,
        lowestPrice: p.lowestPrice,
        source: 'demo' as const,
      })),
    };
  },

  getProduct: async (id: string): Promise<{ product: CanonicalProduct }> => {
    const found = STATIC_CATALOG.find((p) => p.id === id);
    if (found) return { product: found };

    if (id.startsWith('dj-')) {
      const djId = id.replace('dj-', '');
      const res = await fetch(`https://dummyjson.com/products/${encodeURIComponent(djId)}`);
      if (res.ok) {
        const item = (await res.json()) as Parameters<typeof mapDummyJsonProduct>[0];
        return { product: mapDummyJsonProduct(item) };
      }
    }

    throw new Error('Product not found');
  },

  compareProducts: async (productIds: string[]) => ({
    products: STATIC_CATALOG.filter((p) => productIds.includes(p.id)),
  }),

  resolveUrl: async (url: string) => {
    const lower = url.toLowerCase();
    let retailerName = 'Online Retailer';
    let retailerSlug: RetailerSlug = 'amazon';
    if (lower.includes('amazon.')) {
      retailerName = 'Amazon India';
      retailerSlug = 'amazon';
    } else if (lower.includes('flipkart.')) {
      retailerName = 'Flipkart';
      retailerSlug = 'flipkart';
    } else if (lower.includes('myntra.')) {
      retailerName = 'Myntra';
      retailerSlug = 'myntra';
    } else if (lower.includes('croma.')) {
      retailerName = 'Croma';
      retailerSlug = 'croma';
    } else if (lower.includes('reliancedigital.')) {
      retailerName = 'Reliance Digital';
      retailerSlug = 'reliance-digital';
    } else if (lower.includes('tatacliq.')) {
      retailerName = 'Tata CLiQ';
      retailerSlug = 'tatacliq';
    } else {
      return {
        success: false,
        error: 'Unsupported URL. Paste a product link from Amazon India, Flipkart, Myntra, Croma, Reliance Digital, or Tata CLiQ.',
      };
    }

    const matched =
      STATIC_CATALOG.find((p) => lower.includes(p.model.toLowerCase().replace(/\s+/g, '-'))) || STATIC_CATALOG[0];

    return {
      success: true,
      notice: `Resolved via ${retailerName} URL parser (Static Demo Mode).`,
      universalStoreLinks: buildUniversalLinks(matched.title),
      parsed: {
        retailerName,
        retailerSlug,
        productIdentifier: matched.id.toUpperCase(),
        normalizedUrl: url,
      },
      product: matched,
    };
  },

  getPriceHistory: async (id: string, days = 30): Promise<PriceHistoryResponse> => {
    const product = STATIC_CATALOG.find((p) => p.id === id) || STATIC_CATALOG[0];
    const base = product.lowestPrice || 24990;
    const observations = Array.from({ length: Math.min(days, 30) }).map((_, idx) => {
      const d = new Date(Date.now() - (Math.min(days, 30) - idx) * 86_400_000);
      const wave = Math.round(Math.sin(idx * 0.5) * base * 0.04 + (idx % 5 === 0 ? base * 0.02 : 0));
      return {
        id: `obs-${idx}`,
        productId: id,
        retailerSlug: product.bestRetailerSlug || 'amazon',
        price: base + wave,
        originalPrice: product.listings[0]?.originalPrice ?? null,
        currency: 'INR' as const,
        source: 'demo' as const,
        observedAt: d.toISOString(),
      };
    });

    const prices = observations.map((o) => o.price);
    return {
      productId: id,
      days,
      hasEnoughData: true,
      message: 'Historical trend generated in Static Demo Mode.',
      observations,
      stats: {
        currentPrice: prices[prices.length - 1],
        highestPrice: Math.max(...prices),
        lowestPrice: Math.min(...prices),
        averagePrice: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
      },
    };
  },

  getRecommendation: async (productId: string): Promise<{ recommendation: AiRecommendationResult }> => {
    const product =
      STATIC_CATALOG.find((p) => p.id === productId) ||
      (await staticDemoFallback.getProduct(productId).then((r) => r.product).catch(() => STATIC_CATALOG[0]));
    const best = product.listings[0];
    const second = product.listings[1];
    const savingsVsNext = best && second && best.price && second.price ? second.price - best.price : 0;

    return {
      recommendation: {
        productId: product.id,
        productTitle: product.title,
        variant: product.variant,
        mode: 'deterministic_fallback',
        dataSourceNotice: 'Generated by BuyWise Decision Engine (Demo Mode).',
        bestOverallDeal: best && best.price
          ? {
              retailer: best.retailer,
              retailerSlug: best.retailerSlug,
              price: best.price,
              savingsVsNext,
              productUrl: best.productUrl,
              linkType: best.linkType,
              verificationStatus: best.verificationStatus,
              source: best.source,
            }
          : null,
        lowestPriceDeal: best && best.price ? { retailer: best.retailer, price: best.price, source: best.source } : null,
        bestValueForMoney: best ? `${best.retailer} offers the lowest verified variant price.` : 'Compare across stores.',
        explanation: best
          ? `${best.retailer} currently offers the lowest price at ₹${(best.price ?? 0).toLocaleString('en-IN')}${
              savingsVsNext > 0 ? `, saving you ₹${savingsVsNext.toLocaleString('en-IN')} over ${second.retailer}` : ''
            } for the exact ${product.variant} variant.`
          : 'Compare listings across retailers.',
        considerations: [
          `Variant locked strictly to ${product.variant} so prices are apples-to-apples.`,
          best?.deliveryInfo ? `Delivery: ${best.deliveryInfo}.` : 'Check seller ratings & bank offers at checkout.',
          'Authorized brand warranty applies across all listed Indian retailers.',
        ],
        missingDataNotices: ['Live retailer API credentials are not connected in static preview mode.'],
      },
    };
  },

  sendChat: async (payload: { message: string; productId?: string }) => {
    const q = payload.message.toLowerCase();
    const matched = STATIC_CATALOG.filter((p) =>
      `${p.title} ${p.brand} ${p.categorySlug}`.toLowerCase().split(' ').some((w) => w.length > 2 && q.includes(w))
    ).slice(0, 2);
    const refs = (matched.length ? matched : STATIC_CATALOG.slice(0, 2)).map((p) => ({
      id: p.id,
      title: p.title,
      variant: p.variant,
      lowestPrice: p.lowestPrice,
      bestRetailer: p.bestRetailer,
    }));

    return {
      conversationId: 'static-demo-conv',
      reply: matched.length
        ? `Based on our latest variant-matched catalog, **${matched[0].title}** (${matched[0].variant}) is currently lowest at **₹${(matched[0].lowestPrice ?? 0).toLocaleString('en-IN')}** on **${matched[0].bestRetailer}**. You can save up to **₹${matched[0].priceSpread.toLocaleString('en-IN')}** compared to the highest-priced store.`
        : `I can help you compare exact product variants across Amazon India, Flipkart, Myntra, Croma, Reliance Digital, and Tata CLiQ. Try asking about Sony WH-1000XM5, iPhone 16 Pro, MacBook Air M3, Nike Air Force 1, or Wakefit Bedsheets!`,
      mode: 'deterministic_fallback' as const,
      referencedProducts: refs,
    };
  },

  getWishlist: async () => ({
    items: readJsonStorage<WishlistItem[]>(STORAGE_KEYS.wishlist, []),
  }),
  addToWishlist: async (productId: string) => {
    const product = STATIC_CATALOG.find((p) => p.id === productId) || STATIC_CATALOG[0];
    const items = readJsonStorage<WishlistItem[]>(STORAGE_KEYS.wishlist, []);
    const item: WishlistItem = {
      id: `wl-${Date.now()}`,
      userId: 'demo-user',
      productId: product.id,
      productTitle: product.title,
      productBrand: product.brand,
      productVariant: product.variant,
      productImage: product.imageUrl,
      retailerSlug: product.bestRetailerSlug,
      savedPrice: product.lowestPrice,
      currentPrice: product.lowestPrice,
      priceDelta: 0,
      bestRetailer: product.bestRetailer,
      bestUrl: product.listings[0]?.productUrl ?? null,
      productUrl: product.listings[0]?.productUrl ?? null,
      createdAt: new Date().toISOString(),
    };
    writeJsonStorage(STORAGE_KEYS.wishlist, [item, ...items.filter((i) => i.productId !== product.id)]);
    return { item };
  },
  removeFromWishlist: async (id: string) => {
    const items = readJsonStorage<WishlistItem[]>(STORAGE_KEYS.wishlist, []);
    writeJsonStorage(STORAGE_KEYS.wishlist, items.filter((i) => i.id !== id));
    return { ok: true };
  },

  getAlerts: async () => ({
    alerts: readJsonStorage<PriceAlert[]>(STORAGE_KEYS.alerts, []),
    monitor: (await staticDemoFallback.getHealth()).alertMonitor,
  }),
  createAlert: async (payload: { productId: string; targetPrice: number }) => {
    const product = STATIC_CATALOG.find((p) => p.id === payload.productId) || STATIC_CATALOG[0];
    const alerts = readJsonStorage<PriceAlert[]>(STORAGE_KEYS.alerts, []);
    const alert: PriceAlert = {
      id: `al-${Date.now()}`,
      userId: 'demo-user',
      productId: product.id,
      productTitle: product.title,
      productVariant: product.variant,
      productImage: product.imageUrl,
      targetPrice: payload.targetPrice,
      currentPrice: product.lowestPrice,
      retailerSlug: product.bestRetailerSlug,
      status: 'active',
      triggeredAt: null,
      lastCheckedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    writeJsonStorage(STORAGE_KEYS.alerts, [alert, ...alerts]);
    return { alert };
  },
  deleteAlert: async (id: string) => {
    const alerts = readJsonStorage<PriceAlert[]>(STORAGE_KEYS.alerts, []);
    writeJsonStorage(STORAGE_KEYS.alerts, alerts.filter((a) => a.id !== id));
    return { ok: true };
  },

  getNotifications: async () => ({
    notifications: readJsonStorage<NotificationItem[]>(STORAGE_KEYS.notifications, []),
  }),
  getMonitorStatus: async (): Promise<{ monitor: MonitorStatus }> => ({
    monitor: (await staticDemoFallback.getHealth()).alertMonitor,
  }),
  getAuthMode: async () => ({ mode: 'local_dev' as const, googleAuthConfigured: false }),
  getDashboard: async () => {
    const wishlist = readJsonStorage<WishlistItem[]>(STORAGE_KEYS.wishlist, []);
    const alerts = readJsonStorage<PriceAlert[]>(STORAGE_KEYS.alerts, []);
    const notifications = readJsonStorage<NotificationItem[]>(STORAGE_KEYS.notifications, []);
    const profile: UserProfile = {
      id: 'demo-user',
      email: 'shopper@buywise.demo',
      fullName: 'BuyWise Shopper',
      avatarUrl: null,
      emailNotifications: true,
      inAppNotifications: true,
      preferredCurrency: 'INR',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return {
      profile,
      summary: {
        wishlistCount: wishlist.length,
        activeAlertsCount: alerts.filter((a) => a.status === 'active').length,
        triggeredAlertsCount: alerts.filter((a) => a.status === 'triggered').length,
        unreadNotificationsCount: notifications.filter((n) => !n.isRead).length,
      },
      wishlist,
      alerts,
      searchHistory: [],
      comparisonHistory: [],
      notifications,
      monitor: (await staticDemoFallback.getHealth()).alertMonitor,
    };
  },
};
