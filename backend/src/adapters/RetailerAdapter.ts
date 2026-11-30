import type { NormalizedListing, RetailerInfo, RetailerSlug } from '../types/index.js';

export interface RetailerAdapter {
  readonly slug: RetailerSlug;
  readonly name: string;
  readonly domain: string;

  isLiveConfigured(): boolean;
  getMissingCredentials(): string[];
  getInfo(): RetailerInfo;
  search(query: string): Promise<NormalizedListing[]>;
  getByExternalId(externalId: string, searchHint?: string): Promise<NormalizedListing | null>;
  getAllCatalogListings(): Promise<NormalizedListing[]>;
}
