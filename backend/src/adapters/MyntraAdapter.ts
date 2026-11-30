import { env } from '../config/env.js';
import type { NormalizedListing, RetailerInfo } from '../types/index.js';
import {
  findDemoListingByExternalId,
  getDemoListings,
  searchDemoListingsForRetailer,
} from './DemoCatalogProvider.js';
import type { RetailerAdapter } from './RetailerAdapter.js';

export class MyntraAdapter implements RetailerAdapter {
  readonly slug = 'myntra' as const;
  readonly name = 'Myntra';
  readonly domain = 'myntra.com';

  isLiveConfigured(): boolean {
    return Boolean(env.retailers.myntra.apiKey && env.retailers.myntra.endpoint);
  }

  getMissingCredentials(): string[] {
    const missing: string[] = [];
    if (!env.retailers.myntra.apiKey) missing.push('MYNTRA_API_KEY');
    if (!env.retailers.myntra.endpoint) missing.push('MYNTRA_API_ENDPOINT');
    return missing;
  }

  getInfo(): RetailerInfo {
    return {
      slug: this.slug,
      name: this.name,
      domain: this.domain,
      status: this.isLiveConfigured() ? 'live' : 'demo',
      missingCredentials: this.getMissingCredentials(),
      returnPolicySummary: '14-day hassle-free returns and size exchanges on fashion & footwear',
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
