import { env } from '../config/env.js';
import type { NormalizedListing, RetailerInfo } from '../types/index.js';
import { buildStoreSearchUrl, validateRetailerProductLink } from '../utils/urlValidator.js';
import {
  findDemoListingByExternalId,
  getDemoListings,
  searchDemoListingsForRetailer,
} from './DemoCatalogProvider.js';
import type { RetailerAdapter } from './RetailerAdapter.js';

export class FlipkartAdapter implements RetailerAdapter {
  readonly slug = 'flipkart' as const;
  readonly name = 'Flipkart';
  readonly domain = 'flipkart.com';

  isLiveConfigured(): boolean {
    const { affiliateId, affiliateToken } = env.retailers.flipkart;
    return Boolean(affiliateId && affiliateToken);
  }

  getMissingCredentials(): string[] {
    const missing: string[] = [];
    if (!env.retailers.flipkart.affiliateId) missing.push('FLIPKART_AFFILIATE_ID');
    if (!env.retailers.flipkart.affiliateToken) missing.push('FLIPKART_AFFILIATE_TOKEN');
    return missing;
  }

  getInfo(): RetailerInfo {
    const live = this.isLiveConfigured();
    return {
      slug: this.slug,
      name: this.name,
      domain: this.domain,
      status: live ? 'live' : 'demo',
      missingCredentials: this.getMissingCredentials(),
      returnPolicySummary: '7-day service center replacement for electronics; 10-day return on home & fashion',
    };
  }

  async search(query: string): Promise<NormalizedListing[]> {
    if (!this.isLiveConfigured()) {
      return searchDemoListingsForRetailer(this.slug, query);
    }

    try {
      const res = await fetch(
        `https://affiliate-api.flipkart.net/affiliate/1.0/search.json?query=${encodeURIComponent(query)}&resultCount=10`,
        {
          headers: {
            'Fk-Affiliate-Id': env.retailers.flipkart.affiliateId,
            'Fk-Affiliate-Token': env.retailers.flipkart.affiliateToken,
          },
          signal: AbortSignal.timeout(5000),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as { products?: Array<Record<string, unknown>> };
        if (Array.isArray(json.products) && json.products.length > 0) {
          const nowIso = new Date().toISOString();
          return json.products.slice(0, 10).map((p) => {
            const base = (p.productBaseInfoV1 || {}) as Record<string, unknown>;
            const priceObj = (base.flipkartSpecialPrice || base.flipkartSellingPrice || {}) as Record<string, unknown>;
            const mrpObj = (base.maximumRetailPrice || {}) as Record<string, unknown>;
            const imageUrls = (base.imageUrls || {}) as Record<string, string>;
            const title = String(base.title || query);
            const brand = String(base.productBrand || 'Unknown');
            const price = Number(priceObj.amount || 0);
            const originalPrice = mrpObj.amount ? Number(mrpObj.amount) : null;
            const discountPercentage =
              originalPrice && originalPrice > price
                ? Math.round(((originalPrice - price) / originalPrice) * 100)
                : null;
            const rawUrl = typeof base.productUrl === 'string' ? base.productUrl : null;
            const linkCheck = validateRetailerProductLink(rawUrl, this.slug);

            return {
              productId: `flipkart:${String(base.productId || '')}`,
              canonicalProductId: `flipkart-${String(base.productId || '')}`,
              title,
              productTitle: title,
              brand,
              model: title,
              categorySlug: 'smartphones',
              variant: 'Standard',
              variantKey: 'standard',
              specs: {},
              price,
              originalPrice,
              discountPercentage,
              currency: 'INR',
              retailer: this.name,
              retailerSlug: this.slug,
              productUrl: linkCheck.valid ? linkCheck.url : buildStoreSearchUrl(this.slug, title),
              linkType: linkCheck.valid ? 'verified_direct' : 'store_search',
              imageUrl: imageUrls['400x400'] || imageUrls['200x200'] || null,
              availability: base.inStock ? 'in_stock' : 'out_of_stock',
              rating: null,
              reviewCount: null,
              deliveryInfo: null,
              deliveryCharge: null,
              returnPolicy: null,
              source: 'live',
              verificationStatus: linkCheck.valid ? 'verified' : 'unverified',
              lastVerified: linkCheck.valid ? nowIso : null,
              lastUpdated: nowIso,
              linkMessage: linkCheck.reason,
            } satisfies NormalizedListing;
          });
        }
      }
    } catch {
      // Fall through cleanly
    }
    return searchDemoListingsForRetailer(this.slug, query);
  }

  async getByExternalId(externalId: string, searchHint?: string): Promise<NormalizedListing | null> {
    return findDemoListingByExternalId(this.slug, externalId, searchHint);
  }

  async getAllCatalogListings(): Promise<NormalizedListing[]> {
    return getDemoListings().filter((item) => item.retailerSlug === this.slug);
  }
}
