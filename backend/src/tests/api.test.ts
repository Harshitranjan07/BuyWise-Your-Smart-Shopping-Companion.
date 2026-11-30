import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { validateAndParseRetailerUrl, validateRetailerProductLink } from '../utils/urlValidator.js';

const app = createApp();

describe('BuyWise Security & Strict Link Validation', () => {
  it('blocks localhost, private IPv4/IPv6, and unsupported domains', () => {
    expect(validateAndParseRetailerUrl('http://localhost:4000/dp/B0CHX1W1XY').valid).toBe(false);
    expect(validateAndParseRetailerUrl('http://127.0.0.1/product').valid).toBe(false);
    expect(validateAndParseRetailerUrl('http://192.168.1.10/item').valid).toBe(false);
    expect(validateAndParseRetailerUrl('https://evil-store.example/dp/B0CHX1W1XY').valid).toBe(false);
    expect(validateAndParseRetailerUrl('javascript:alert(1)').valid).toBe(false);
  });

  it('rejects generic homepages, wrong domains, and placeholder URLs in link validation', () => {
    expect(validateRetailerProductLink('https://www.amazon.in/', 'amazon').valid).toBe(false);
    expect(validateRetailerProductLink('https://www.flipkart.com/iphone/p/itm123', 'amazon').valid).toBe(false);
    expect(validateRetailerProductLink('https://www.amazon.in/dp/B0DEMOI17B1', 'amazon').valid).toBe(false);
    expect(
      validateRetailerProductLink('https://www.amazon.in/apple-iphone/dp/B0CHX1W1XY', 'amazon').valid
    ).toBe(true);
  });

  it('extracts retailer and identifier from supported Indian e-commerce URLs', () => {
    const amazon = validateAndParseRetailerUrl(
      'https://www.amazon.in/apple-iphone-17-128gb-black/dp/B0CHX1W1XY'
    );
    expect(amazon.valid).toBe(true);
    expect(amazon.retailerSlug).toBe('amazon');
    expect(amazon.productIdentifier).toBe('B0CHX1W1XY');
  });
});

describe('BuyWise Universal Multi-Category Search & Variant Matching', () => {
  it('finds non-electronics everyday categories like bedsheet, coffee maker, perfume, and chair', async () => {
    for (const q of ['bedsheet', 'coffee maker', 'office chair', 'perfume', 'whey protein']) {
      const res = await request(app).get(`/api/products/search?q=${encodeURIComponent(q)}`);
      expect(res.status).toBe(200);
      expect(res.body.exactMatchFound).toBe(true);
      expect(res.body.items.length).toBeGreaterThanOrEqual(1);
      expect(res.body.items[0].imageUrl).toMatch(/^https:\/\//);
      expect(res.body.items[0].listings[0].productUrl).toMatch(/^https:\/\//);
    }
  });

  it('handles extra spaces, capitalization, and punctuation in product search', async () => {
    const res = await request(app).get('/api/products/search?q=+++nothing+++PHONE+(3)+++');
    expect(res.status).toBe(200);
    expect(res.body.exactMatchFound).toBe(true);
    expect(res.body.items.length).toBeGreaterThanOrEqual(2);
    expect(res.body.items[0].brand).toBe('Nothing');
  });

  it('keeps 128GB and 256GB variants strictly separated when variant is specified', async () => {
    const res = await request(app).get('/api/products/search?q=iPhone+17+256GB');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(1);
    expect(res.body.items[0].variant).toContain('256GB');
  });

  it('returns empty exact matches, separate related suggestions, and universal store links for missing variants', async () => {
    const res = await request(app).get('/api/products/search?q=iPhone+17+Pro+Max+2TB');
    expect(res.status).toBe(200);
    expect(res.body.exactMatchFound).toBe(false);
    expect(res.body.items.length).toBe(0);
    expect(res.body.relatedSuggestions.length).toBeGreaterThan(0);
    expect(res.body.universalStoreLinks.length).toBeGreaterThan(0);
  });

  it('resolves supported product URL with real store shopping links', async () => {
    const res = await request(app).post('/api/products/resolve-url').send({
      url: 'https://www.amazon.in/apple-iphone-17-128gb-black/dp/B0CHX1W1XY',
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.product.brand).toBe('Apple');
    expect(res.body.product.listings[0].productUrl).toMatch(/^https:\/\//);
  });

  it('returns honest building message when verified price history is unavailable', async () => {
    const searchRes = await request(app).get('/api/products/search?q=Nothing+Phone');
    const productId = searchRes.body.items[0].id;
    const histRes = await request(app).get(`/api/products/${productId}/price-history?days=30`);
    expect(histRes.status).toBe(200);
    expect(histRes.body.hasEnoughData).toBe(false);
    expect(histRes.body.message).toBe(
      'Price history is building. Check back as we collect verified price observations.'
    );
  });
});

describe('BuyWise AI, Auth, Wishlist & Price Alerts Flow', () => {
  it('generates grounded AI recommendation and chat response', async () => {
    const searchRes = await request(app).get('/api/products/search?q=Sony+WH-1000XM5');
    const productId = searchRes.body.items[0].id;

    const recRes = await request(app).post('/api/ai/recommend').send({ productId });
    expect(recRes.status).toBe(200);
    expect(recRes.body.recommendation.bestOverallDeal.retailer).toBe('Amazon India');
    expect(recRes.body.recommendation.bestOverallDeal.price).toBe(24990);

    const chatRes = await request(app).post('/api/ai/chat').send({
      message: 'Which platform has the cheapest Sony WH-1000XM5?',
      productId,
    });
    expect(chatRes.status).toBe(200);
    expect(chatRes.body.reply).toContain('Amazon India');
  });

  it('supports signup, wishlist, price alert lifecycle, and monitor check', async () => {
    const email = `test-${Date.now()}@buywise.in`;
    const signup = await request(app).post('/api/auth/signup').send({
      email,
      password: 'Password123!',
      fullName: 'Test Shopper',
    });
    expect(signup.status).toBe(201);
    const token = signup.body.token as string;

    const searchRes = await request(app).get('/api/products/search?q=Nothing+Phone+3');
    const product = searchRes.body.items[0];

    const wishAdd = await request(app)
      .post('/api/wishlist')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: product.id });
    expect(wishAdd.status).toBe(201);

    const alertCreate = await request(app)
      .post('/api/alerts')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: product.id, targetPrice: product.lowestPrice + 1000 });
    expect(alertCreate.status).toBe(201);
    expect(alertCreate.body.alert.status).toBe('triggered');

    const checkRun = await request(app)
      .post('/api/alerts/run-check')
      .set('Authorization', `Bearer ${token}`);
    expect(checkRun.status).toBe(200);

    const dashboard = await request(app)
      .get('/api/user/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.summary.wishlistCount).toBe(1);
    expect(dashboard.body.alerts.length).toBe(1);
  });
});
