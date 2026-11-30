import { env } from '../config/env.js';
import type { NormalizedListing, RetailerInfo } from '../types/index.js';
import {
  findDemoListingByExternalId,
  getDemoListings,
  searchDemoListingsForRetailer,
} from './DemoCatalogProvider.js';
import type { RetailerAdapter } from './RetailerAdapter.js';

export class TataCliqAdapter implements RetailerAdapter {
  readonly slug = 'tatacliq' as const;
  readonly name = 'Tata CLiQ';
  readonly domain = 'tatacliq.com';

  isLiveConfigured(): boolean {
    return Boolean(env.retailers.tatacliq.apiKey && env.retailers.tatacliq.endpoint);
  }

  getMissingCredentials(): string[] {
    const missing: string[] = [];
    if (!env.retailers.tatacliq.apiKey) missing.push('TATACLIQ_API_KEY');
    if (!env.retailers.tatacliq.endpoint) missing.push('TATACLIQ_API_ENDPOINT');
    return missing;
  }

  getInfo(): RetailerInfo {
    return {
      slug: this.slug,
      name: this.name,
      domain: this.domain,
      status: this.isLiveConfigured() ? 'live' : 'demo',
      missingCredentials: this.getMissingCredentials(),
      returnPolicySummary: '15-day return on fashion; 7-day replacement on electronics',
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
