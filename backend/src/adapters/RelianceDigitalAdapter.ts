import { env } from '../config/env.js';
import type { NormalizedListing, RetailerInfo } from '../types/index.js';
import {
  findDemoListingByExternalId,
  getDemoListings,
  searchDemoListingsForRetailer,
} from './DemoCatalogProvider.js';
import type { RetailerAdapter } from './RetailerAdapter.js';

export class RelianceDigitalAdapter implements RetailerAdapter {
  readonly slug = 'reliance-digital' as const;
  readonly name = 'Reliance Digital';
  readonly domain = 'reliancedigital.in';

  isLiveConfigured(): boolean {
    return Boolean(
      env.retailers.relianceDigital.apiKey && env.retailers.relianceDigital.endpoint
    );
  }

  getMissingCredentials(): string[] {
    const missing: string[] = [];
    if (!env.retailers.relianceDigital.apiKey) missing.push('RELIANCE_DIGITAL_API_KEY');
    if (!env.retailers.relianceDigital.endpoint) missing.push('RELIANCE_DIGITAL_API_ENDPOINT');
    return missing;
  }

  getInfo(): RetailerInfo {
    return {
      slug: this.slug,
      name: this.name,
      domain: this.domain,
      status: this.isLiveConfigured() ? 'live' : 'demo',
      missingCredentials: this.getMissingCredentials(),
      returnPolicySummary: '7-day DOA replacement + pan-India resQ service support',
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
