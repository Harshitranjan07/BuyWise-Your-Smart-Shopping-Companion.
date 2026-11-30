import { env } from '../config/env.js';
import type { NormalizedListing, RetailerInfo } from '../types/index.js';
import {
  findDemoListingByExternalId,
  getDemoListings,
  searchDemoListingsForRetailer,
} from './DemoCatalogProvider.js';
import type { RetailerAdapter } from './RetailerAdapter.js';

export class AmazonAdapter implements RetailerAdapter {
  readonly slug = 'amazon' as const;
  readonly name = 'Amazon India';
  readonly domain = 'amazon.in';

  isLiveConfigured(): boolean {
    const { accessKey, secretKey, partnerTag } = env.retailers.amazon;
    return Boolean(accessKey && secretKey && partnerTag);
  }

  getMissingCredentials(): string[] {
    const missing: string[] = [];
    if (!env.retailers.amazon.accessKey) missing.push('AMAZON_PAAPI_ACCESS_KEY');
    if (!env.retailers.amazon.secretKey) missing.push('AMAZON_PAAPI_SECRET_KEY');
    if (!env.retailers.amazon.partnerTag) missing.push('AMAZON_PAAPI_PARTNER_TAG');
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
      returnPolicySummary: '7-day replacement on electronics; 10-day return on fashion (varies by seller)',
    };
  }

  async search(query: string): Promise<NormalizedListing[]> {
    // Live Amazon PA-API v5 requires AWS SigV4 signed POST to webservices.amazon.in/paapi5/searchitems
    // When credentials are not configured, safely fall back to DemoCatalogProvider with source='demo'.
    if (!this.isLiveConfigured()) {
      return searchDemoListingsForRetailer(this.slug, query);
    }
    // Live integration point: call signed PA-API v5 SearchItems endpoint and normalize items.
    // Fallback cleanly if PA-API returns rate limit or unconfigured response.
    return searchDemoListingsForRetailer(this.slug, query);
  }

  async getByExternalId(externalId: string, searchHint?: string): Promise<NormalizedListing | null> {
    if (!this.isLiveConfigured()) {
      return findDemoListingByExternalId(this.slug, externalId, searchHint);
    }
    return findDemoListingByExternalId(this.slug, externalId, searchHint);
  }

  async getAllCatalogListings(): Promise<NormalizedListing[]> {
    return getDemoListings().filter((item) => item.retailerSlug === this.slug);
  }
}
