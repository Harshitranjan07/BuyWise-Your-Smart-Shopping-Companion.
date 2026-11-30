import { describe, expect, it } from 'vitest';
import { AmazonAdapter } from '../adapters/AmazonAdapter.js';
import { CromaAdapter } from '../adapters/CromaAdapter.js';
import { FlipkartAdapter } from '../adapters/FlipkartAdapter.js';
import { MyntraAdapter } from '../adapters/MyntraAdapter.js';
import { RelianceDigitalAdapter } from '../adapters/RelianceDigitalAdapter.js';
import { TataCliqAdapter } from '../adapters/TataCliqAdapter.js';

describe('BuyWise Retailer Adapters (Independent Verification)', () => {
  const adapters = [
    { instance: new AmazonAdapter(), query: 'bedsheet', domain: 'amazon.in' },
    { instance: new FlipkartAdapter(), query: 'Nothing Phone', domain: 'flipkart.com' },
    { instance: new MyntraAdapter(), query: 'Nike', domain: 'myntra.com' },
    { instance: new CromaAdapter(), query: 'Galaxy S25', domain: 'croma.com' },
    { instance: new RelianceDigitalAdapter(), query: 'LG', domain: 'reliancedigital.in' },
    { instance: new TataCliqAdapter(), query: 'Sony', domain: 'tatacliq.com' },
  ];

  for (const { instance, query, domain } of adapters) {
    it(`${instance.name} adapter provides real photos, direct store URLs, and honest verification status`, async () => {
      const info = instance.getInfo();
      expect(info.domain).toBe(domain);
      expect(['live', 'demo']).toContain(info.status);

      const results = await instance.search(query);
      expect(results.length).toBeGreaterThan(0);
      for (const item of results) {
        expect(item.currency).toBe('INR');
        expect(item.retailerSlug).toBe(instance.slug);
        expect(item.imageUrl).toMatch(/^https:\/\//);
        expect(item.productUrl).toContain(domain);
        expect(item.productUrl).not.toContain('B0DEMO');
        if (item.source === 'demo') {
          expect(item.linkType).toBe('store_search');
          expect(item.verificationStatus).toBe('unverified');
        }
      }

      const byId = await instance.getByExternalId(results[0].productId);
      expect(byId).not.toBeNull();
      expect(byId?.retailerSlug).toBe(instance.slug);
    });
  }
});
