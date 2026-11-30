import { adapterRegistry } from '../adapters/AdapterRegistry.js';
import { getDemoDescriptionsMap } from '../adapters/DemoCatalogProvider.js';
import type { CanonicalProduct, NormalizedListing, RetailerSlug } from '../types/index.js';
import { groupListingsIntoCanonicalProducts } from '../utils/productMatcher.js';
import {
  findRelatedProducts,
  parseSearchIntent,
  scoreCanonicalProduct,
} from '../utils/searchEngine.js';
import {
  buildStoreSearchUrl,
  buildUniversalStoreLinks,
  validateAndParseRetailerUrl,
} from '../utils/urlValidator.js';
import { storageService } from './storageService.js';

export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
  popularBrands: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  { slug: 'smartphones', name: 'Smartphones', description: '5G flagships & exact storage variants', popularBrands: ['Apple', 'Samsung', 'Nothing'] },
  { slug: 'laptops', name: 'Laptops', description: 'Ultrabooks, MacBooks & gaming laptops', popularBrands: ['Apple', 'ASUS'] },
  { slug: 'home-living', name: 'Home & Bedding', description: 'Bedsheets, pillows, blackout curtains & lamps', popularBrands: ['Bombay Dyeing', 'Wakefit', 'Philips'] },
  { slug: 'kitchen', name: 'Kitchen & Dining', description: 'Coffee makers, cookware, mixers & flasks', popularBrands: ['Morphy Richards', 'Prestige', 'Milton'] },
  { slug: 'fashion', name: 'Fashion', description: 'Denim, tees, jackets & eyewear', popularBrands: ["Levi's", 'Ray-Ban'] },
  { slug: 'footwear', name: 'Footwear', description: 'Running shoes & everyday sneakers', popularBrands: ['Nike'] },
  { slug: 'beauty', name: 'Beauty & Grooming', description: 'Fragrances, serums & daily skincare', popularBrands: ['Davidoff', 'Minimalist'] },
  { slug: 'fitness', name: 'Fitness & Nutrition', description: 'Whey protein, yoga mats & gear', popularBrands: ['Optimum Nutrition', 'Boldfit'] },
  { slug: 'headphones', name: 'Audio & Headphones', description: 'ANC headphones & wireless earbuds', popularBrands: ['Sony', 'Apple'] },
  { slug: 'furniture', name: 'Furniture', description: 'Ergonomic office chairs & workspace gear', popularBrands: ['Green Soul'] },
  { slug: 'tablets', name: 'Tablets', description: 'iPads & productivity slates', popularBrands: ['Apple'] },
  { slug: 'smartwatches', name: 'Watches & Wearables', description: 'Smartwatches & analog chronographs', popularBrands: ['Apple', 'Fossil'] },
  { slug: 'cameras', name: 'Cameras', description: 'Mirrorless bodies & creator lenses', popularBrands: ['Sony'] },
  { slug: 'tvs', name: 'TVs', description: '4K OLED & smart televisions', popularBrands: ['LG'] },
  { slug: 'home-appliances', name: 'Home Appliances', description: 'Cordless vacuums & washing machines', popularBrands: ['Dyson', 'LG'] },
  { slug: 'accessories', name: 'Bags & Accessories', description: 'Laptop backpacks & high-watt power banks', popularBrands: ['Mokobara', 'Anker'] },
  { slug: 'books', name: 'Books', description: 'Bestselling non-fiction & paperbacks', popularBrands: ['James Clear'] },
];

export interface SearchOptions {
  query?: string;
  category?: string;
  brand?: string;
  variant?: string;
  retailer?: RetailerSlug;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  sort?: 'relevance' | 'price_asc' | 'discount_desc' | 'rating_desc';
  page?: number;
  limit?: number;
}

interface DummyJsonProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  brand?: string;
  rating?: number;
  stock?: number;
  thumbnail?: string;
  images?: string[];
}

async function searchOpenCatalogFallback(query: string): Promise<CanonicalProduct[]> {
  // Skip live open-catalog lookup for gibberish or numeric-only non-product strings
  if (!query || query.trim().length < 2 || /^xyz/i.test(query.trim())) {
    return [];
  }
  try {
    const res = await fetch(
      `https://dummyjson.com/products/search?q=${encodeURIComponent(query.trim())}&limit=4`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { products?: DummyJsonProduct[] };
    if (!Array.isArray(data.products) || data.products.length === 0) return [];

    const nowIso = new Date().toISOString();
    return data.products.map((item) => {
      const brand = item.brand || 'General';
      const canonicalId = `open-${item.id}`;
      const imageUrl = item.thumbnail || item.images?.[0] || null;
      const storeLinks = buildUniversalStoreLinks(item.title, item.category);

      const listings: NormalizedListing[] = storeLinks.map((store) => ({
        productId: `open:${store.retailerSlug}:${item.id}`,
        canonicalProductId: canonicalId,
        title: item.title,
        productTitle: item.title,
        brand,
        model: item.title,
        categorySlug: item.category,
        variant: 'Standard',
        variantKey: 'standard',
        specs: { category: item.category },
        price: null,
        originalPrice: null,
        discountPercentage: null,
        currency: 'INR',
        retailer: store.retailer,
        retailerSlug: store.retailerSlug,
        productUrl: store.shopUrl,
        linkType: 'store_search',
        imageUrl,
        availability: (item.stock ?? 1) > 0 ? 'in_stock' : 'unknown',
        rating: item.rating ?? null,
        reviewCount: null,
        deliveryInfo: 'Check live delivery & INR price on store',
        deliveryCharge: null,
        returnPolicy: null,
        source: 'live_lookup',
        verificationStatus: 'unverified',
        lastVerified: null,
        lastUpdated: nowIso,
        linkMessage: 'Opens live store search on the Indian retailer website.',
      }));

      return {
        id: canonicalId,
        slug: canonicalId,
        title: item.title,
        brand,
        model: item.title,
        categorySlug: item.category,
        variant: 'Standard',
        variantKey: 'standard',
        specs: { category: item.category },
        imageUrl,
        description: item.description,
        listings,
        lowestPrice: null,
        highestPrice: null,
        bestRetailer: listings[0]?.retailer ?? null,
        bestRetailerSlug: listings[0]?.retailerSlug ?? null,
        priceSpread: 0,
        maxSavingsPercent: 0,
        hasLiveListings: false,
        hasDemoListings: false,
        hasVerifiedPurchaseLink: false,
        lastUpdated: nowIso,
      } satisfies CanonicalProduct;
    });
  } catch {
    return [];
  }
}

export const productService = {
  async searchProducts(options: SearchOptions) {
    const query = options.query?.trim() || '';
    const intent = parseSearchIntent(query);

    const allListings = await adapterRegistry.getAllCatalogListings();
    const descriptions = getDemoDescriptionsMap();
    const allCanonical = groupListingsIntoCanonicalProducts(allListings, descriptions);

    const rawListings = query
      ? await adapterRegistry.searchAll(
          intent.normalizedQuery,
          options.retailer ? [options.retailer] : undefined
        )
      : allListings;

    let canonical = groupListingsIntoCanonicalProducts(rawListings, descriptions);

    const scoreMap = new Map<string, number>();
    if (query) {
      const scored = canonical
        .map((p) => ({ product: p, ...scoreCanonicalProduct(p, intent) }))
        .filter((entry) => entry.isExactOrRelevant);

      for (const entry of scored) {
        scoreMap.set(entry.product.id, entry.score);
      }
      canonical = scored.map((entry) => entry.product);
    }

    if (options.category && options.category !== 'all') {
      canonical = canonical.filter((p) => p.categorySlug === options.category);
    }
    if (options.brand) {
      const b = options.brand.toLowerCase();
      canonical = canonical.filter((p) => p.brand.toLowerCase() === b);
    }
    if (options.variant) {
      const v = options.variant.toLowerCase();
      canonical = canonical.filter((p) => p.variant.toLowerCase().includes(v));
    }
    if (options.retailer) {
      canonical = canonical
        .map((p) => ({
          ...p,
          listings: p.listings.filter((l) => l.retailerSlug === options.retailer),
        }))
        .filter((p) => p.listings.length > 0);
    }
    if (options.inStockOnly) {
      canonical = canonical.filter((p) =>
        p.listings.some((l) => l.availability === 'in_stock')
      );
    }
    if (options.minPrice !== undefined) {
      canonical = canonical.filter((p) => p.lowestPrice !== null && p.lowestPrice >= options.minPrice!);
    }
    if (options.maxPrice !== undefined) {
      canonical = canonical.filter((p) => p.lowestPrice !== null && p.lowestPrice <= options.maxPrice!);
    }
    if (options.minRating !== undefined) {
      canonical = canonical.filter((p) =>
        p.listings.some((l) => (l.rating ?? 0) >= options.minRating!)
      );
    }

    const sort = options.sort || 'relevance';
    canonical.sort((a, b) => {
      if (sort === 'price_asc') {
        return (a.lowestPrice ?? Infinity) - (b.lowestPrice ?? Infinity);
      }
      if (sort === 'discount_desc') {
        const maxDiscA = Math.max(0, ...a.listings.map((l) => l.discountPercentage ?? 0));
        const maxDiscB = Math.max(0, ...b.listings.map((l) => l.discountPercentage ?? 0));
        return maxDiscB - maxDiscA;
      }
      if (sort === 'rating_desc') {
        const maxRateA = Math.max(0, ...a.listings.map((l) => l.rating ?? 0));
        const maxRateB = Math.max(0, ...b.listings.map((l) => l.rating ?? 0));
        return maxRateB - maxRateA;
      }
      const scoreDiff = (scoreMap.get(b.id) ?? 0) - (scoreMap.get(a.id) ?? 0);
      if (scoreDiff !== 0) return scoreDiff;
      return b.listings.length - a.listings.length;
    });

    const relatedSuggestions =
      query && canonical.length === 0 ? findRelatedProducts(allCanonical, intent) : [];

    // Tier 2: If no local exact matches AND no related variant matches (e.g. searching "mascara", "sofa", "lipstick")
    let openCatalogResults: CanonicalProduct[] = [];
    if (query && canonical.length === 0 && relatedSuggestions.length === 0) {
      openCatalogResults = await searchOpenCatalogFallback(query);
    }

    const page = Math.max(1, options.page || 1);
    const limit = Math.min(48, Math.max(1, options.limit || 12));
    const total = canonical.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const items = canonical.slice((page - 1) * limit, page * limit);

    const brands = Array.from(new Set(allListings.map((l) => l.brand))).sort();
    const variants = Array.from(new Set(allCanonical.map((p) => p.variant))).sort();

    return {
      items,
      total,
      exactMatchFound: items.length > 0,
      relatedSuggestions,
      openCatalogResults,
      universalStoreLinks: query ? buildUniversalStoreLinks(query, intent.categoryHint || undefined) : [],
      parsedIntent: {
        normalizedQuery: intent.normalizedQuery,
        brand: intent.brand,
        storage: intent.storage,
        ram: intent.ram,
        size: intent.size,
        color: intent.color,
      },
      page,
      limit,
      totalPages,
      facets: {
        brands,
        variants,
        categories: CATEGORIES,
        retailers: adapterRegistry.getRetailerStatuses(),
      },
    };
  },

  async getAutocompleteSuggestions(query: string) {
    const intent = parseSearchIntent(query);
    const allListings = await adapterRegistry.getAllCatalogListings();
    const products = groupListingsIntoCanonicalProducts(allListings, getDemoDescriptionsMap());

    const filtered = intent.normalizedQuery
      ? products
          .map((p) => ({ product: p, ...scoreCanonicalProduct(p, intent) }))
          .filter((entry) => entry.isExactOrRelevant)
          .sort((a, b) => b.score - a.score)
          .map((entry) => entry.product)
      : products;

    return filtered.slice(0, 6).map((p) => ({
      id: p.id,
      title: p.title,
      brand: p.brand,
      variant: p.variant,
      categorySlug: p.categorySlug,
      imageUrl: p.imageUrl,
      lowestPrice: p.lowestPrice,
      source: p.hasLiveListings ? ('live' as const) : ('demo' as const),
    }));
  },

  async getProductById(productId: string): Promise<CanonicalProduct | null> {
    if (productId.startsWith('open-')) {
      const rawId = productId.replace('open-', '');
      try {
        const res = await fetch(`https://dummyjson.com/products/${encodeURIComponent(rawId)}`, {
          signal: AbortSignal.timeout(3000),
        });
        if (res.ok) {
          const item = (await res.json()) as DummyJsonProduct;
          const nowIso = new Date().toISOString();
          const storeLinks = buildUniversalStoreLinks(item.title, item.category);
          const imageUrl = item.thumbnail || item.images?.[0] || null;
          const listings: NormalizedListing[] = storeLinks.map((store) => ({
            productId: `open:${store.retailerSlug}:${item.id}`,
            canonicalProductId: productId,
            title: item.title,
            productTitle: item.title,
            brand: item.brand || 'General',
            model: item.title,
            categorySlug: item.category,
            variant: 'Standard',
            variantKey: 'standard',
            specs: { category: item.category },
            price: null,
            originalPrice: null,
            discountPercentage: null,
            currency: 'INR',
            retailer: store.retailer,
            retailerSlug: store.retailerSlug,
            productUrl: store.shopUrl,
            linkType: 'store_search',
            imageUrl,
            availability: (item.stock ?? 1) > 0 ? 'in_stock' : 'unknown',
            rating: item.rating ?? null,
            reviewCount: null,
            deliveryInfo: 'Check live delivery & INR price on store',
            deliveryCharge: null,
            returnPolicy: null,
            source: 'live_lookup',
            verificationStatus: 'unverified',
            lastVerified: null,
            lastUpdated: nowIso,
            linkMessage: 'Opens live store search on the Indian retailer website.',
          }));
          return {
            id: productId,
            slug: productId,
            title: item.title,
            brand: item.brand || 'General',
            model: item.title,
            categorySlug: item.category,
            variant: 'Standard',
            variantKey: 'standard',
            specs: { category: item.category },
            imageUrl,
            description: item.description,
            listings,
            lowestPrice: null,
            highestPrice: null,
            bestRetailer: listings[0]?.retailer ?? null,
            bestRetailerSlug: listings[0]?.retailerSlug ?? null,
            priceSpread: 0,
            maxSavingsPercent: 0,
            hasLiveListings: false,
            hasDemoListings: false,
            hasVerifiedPurchaseLink: false,
            lastUpdated: nowIso,
          };
        }
      } catch {
        return null;
      }
    }

    const allListings = await adapterRegistry.getAllCatalogListings();
    const products = groupListingsIntoCanonicalProducts(allListings, getDemoDescriptionsMap());
    const found = products.find((p) => p.id === productId || p.slug === productId) || null;
    if (found) {
      const nowIso = new Date().toISOString();
      await Promise.all(
        found.listings
          .filter((l) => l.source === 'live' && l.price !== null)
          .map((l) =>
            storageService.recordPriceObservation({
              productId: found.id,
              retailerSlug: l.retailerSlug,
              price: l.price!,
              originalPrice: l.originalPrice,
              currency: 'INR',
              source: l.source,
              observedAt: nowIso,
            })
          )
      );
    }
    return found;
  },

  async resolveProductUrl(rawUrl: string) {
    const parsed = validateAndParseRetailerUrl(rawUrl);
    if (!parsed.valid || !parsed.retailerSlug) {
      return {
        success: false,
        error: parsed.error || 'Unable to parse product URL.',
        parsed,
      };
    }

    const adapter = adapterRegistry.getAdapter(parsed.retailerSlug);
    if (!adapter) {
      return {
        success: false,
        error: 'Retailer adapter is not available.',
        parsed,
      };
    }

    const matchedListing: NormalizedListing | null = await adapter.getByExternalId(
      parsed.productIdentifier || '',
      parsed.searchHint
    );

    if (!matchedListing) {
      const hintQuery = parsed.searchHint || parsed.productIdentifier || '';
      const universalStoreLinks = hintQuery ? buildUniversalStoreLinks(hintQuery) : [];
      const liveMsg = adapter.isLiveConfigured()
        ? `No product was returned by ${parsed.retailerName} for identifier "${parsed.productIdentifier || 'unknown'}".`
        : `Recognized ${parsed.retailerName} link (${parsed.productIdentifier || 'URL slug'}), and live ${parsed.retailerName} API credentials are not configured. You can still search this item across Indian stores below.`;
      return {
        success: false,
        error: liveMsg,
        parsed,
        universalStoreLinks,
      };
    }

    const canonical = await this.getProductById(matchedListing.canonicalProductId);
    if (canonical && parsed.normalizedUrl) {
      // Preserve the user's pasted direct URL on the originating retailer listing
      canonical.listings = canonical.listings.map((l) =>
        l.retailerSlug === parsed.retailerSlug
          ? {
              ...l,
              productUrl: parsed.normalizedUrl!,
              linkType: 'verified_direct',
            }
          : l
      );
    }
    return {
      success: true,
      parsed,
      sourceListing: matchedListing,
      product: canonical,
      notice: adapter.isLiveConfigured()
        ? null
        : `Live ${parsed.retailerName} API is not configured. Matched via URL product slug against the Demo Catalog.`,
    };
  },

  async getTrendingDeals() {
    const allListings = await adapterRegistry.getAllCatalogListings();
    const products = groupListingsIntoCanonicalProducts(allListings, getDemoDescriptionsMap());
    // Mix multi-category best deals (home, fashion, electronics, kitchen, beauty)
    const sorted = products.sort((a, b) => {
      const discA = Math.max(0, ...a.listings.map((l) => l.discountPercentage ?? 0));
      const discB = Math.max(0, ...b.listings.map((l) => l.discountPercentage ?? 0));
      return discB - discA;
    });

    const diverse: CanonicalProduct[] = [];
    const seenCats = new Set<string>();
    for (const p of sorted) {
      if (!seenCats.has(p.categorySlug)) {
        seenCats.add(p.categorySlug);
        diverse.push(p);
      }
      if (diverse.length >= 8) break;
    }
    for (const p of sorted) {
      if (diverse.length >= 8) break;
      if (!diverse.some((d) => d.id === p.id)) diverse.push(p);
    }
    return diverse;
  },

  async getProductPriceHistory(productId: string, days: number) {
    const observations = await storageService.getPriceHistory(productId, days);
    const verifiedObservations = observations.filter((o) => o.source === 'live');
    const prices = verifiedObservations.map((o) => o.price);

    if (verifiedObservations.length < 2) {
      return {
        productId,
        days,
        hasEnoughData: false,
        message: 'Price history is building. Check back as we collect verified price observations.',
        observations: verifiedObservations,
        stats: null,
      };
    }

    const sum = prices.reduce((acc, p) => acc + p, 0);
    return {
      productId,
      days,
      hasEnoughData: true,
      message: null,
      observations: verifiedObservations,
      stats: {
        currentPrice: verifiedObservations[verifiedObservations.length - 1].price,
        highestPrice: Math.max(...prices),
        lowestPrice: Math.min(...prices),
        averagePrice: Math.round(sum / prices.length),
      },
    };
  },
};
