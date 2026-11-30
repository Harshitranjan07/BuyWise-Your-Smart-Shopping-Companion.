import type { NormalizedListing, RetailerInfo, RetailerSlug } from '../types/index.js';
import { AmazonAdapter } from './AmazonAdapter.js';
import { CromaAdapter } from './CromaAdapter.js';
import { FlipkartAdapter } from './FlipkartAdapter.js';
import { MyntraAdapter } from './MyntraAdapter.js';
import { RelianceDigitalAdapter } from './RelianceDigitalAdapter.js';
import type { RetailerAdapter } from './RetailerAdapter.js';
import { TataCliqAdapter } from './TataCliqAdapter.js';

export class AdapterRegistry {
  private adapters: Map<RetailerSlug, RetailerAdapter>;

  constructor() {
    const list: RetailerAdapter[] = [
      new AmazonAdapter(),
      new FlipkartAdapter(),
      new MyntraAdapter(),
      new CromaAdapter(),
      new RelianceDigitalAdapter(),
      new TataCliqAdapter(),
    ];
    this.adapters = new Map(list.map((a) => [a.slug, a]));
  }

  getAllAdapters(): RetailerAdapter[] {
    return Array.from(this.adapters.values());
  }

  getAdapter(slug: RetailerSlug): RetailerAdapter | undefined {
    return this.adapters.get(slug);
  }

  getRetailerStatuses(): RetailerInfo[] {
    return this.getAllAdapters().map((a) => a.getInfo());
  }

  async searchAll(query: string, retailerFilter?: RetailerSlug[]): Promise<NormalizedListing[]> {
    const selected = retailerFilter?.length
      ? this.getAllAdapters().filter((a) => retailerFilter.includes(a.slug))
      : this.getAllAdapters();

    const settled = await Promise.allSettled(selected.map((adapter) => adapter.search(query)));
    const results: NormalizedListing[] = [];

    for (const entry of settled) {
      if (entry.status === 'fulfilled') {
        results.push(...entry.value);
      }
    }
    return results;
  }

  async getAllCatalogListings(): Promise<NormalizedListing[]> {
    const settled = await Promise.allSettled(
      this.getAllAdapters().map((adapter) => adapter.getAllCatalogListings())
    );
    const results: NormalizedListing[] = [];
    for (const entry of settled) {
      if (entry.status === 'fulfilled') {
        results.push(...entry.value);
      }
    }
    return results;
  }
}

export const adapterRegistry = new AdapterRegistry();
