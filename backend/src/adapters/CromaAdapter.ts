import { env } from '../config/env.js';
import type { NormalizedListing, RetailerInfo } from '../types/index.js';
import {
  findDemoListingByExternalId,
  getDemoListings,
  searchDemoListingsForRetailer,
} from './DemoCatalogProvider.js';
import type { RetailerAdapter } from './RetailerAdapter.js';

export class CromaAdapter implements RetailerAdapter {
  readonly slug = 'croma' as const;
  readonly name = 'Croma';
  readonly domain = 'croma.com';

  isLiveConfigured(): boolean {
    return Boolean(env.retailers.croma.apiKey && env.retailers.croma.endpoint);
  }

  getMissingCredentials(): string[] {
    const missing: string[] = [];
    if (!env.retailers.croma.apiKey) missing.push('CROMA_API_KEY');
    if (!env.retailers.croma.endpoint) missing.push('CROMA_API_ENDPOINT');
    return missing;
  }

  getInfo(): RetailerInfo {
    return {
      slug: this.slug,
      name: this.name,
      domain: this.domain,
      status: this.isLiveConfigured() ? 'live' : 'demo',
      missingCredentials: this.getMissingCredentials(),
      returnPolicySummary: '7-day replacement on defective electronics + Croma store pickup',
    };
  }

  async search(query: string): Promise<NormalizedListing[]> {
    return searchDemoListingsForRetailer(this.slug, query);
  }

  async getByExternalId(externalId: string, searchHint?: string): Promise<NormalizedListing | null> {
    return findDemoListingByExternalId(this.slug, externalId, searchHint);
  }

  async getAllCatalogListings(): Promise<NormalizedListing[]> {
    return getDemoListings().filter((item) => item.retailerSlug === this.slug);
  }
}
