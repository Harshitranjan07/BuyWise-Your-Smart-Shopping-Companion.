import { Router } from 'express';
import { z } from 'zod';
import { adapterRegistry } from '../adapters/AdapterRegistry.js';
import { optionalAuth } from '../middleware/auth.js';
import { CATEGORIES, productService } from '../services/productService.js';
import { storageService } from '../services/storageService.js';
import type { RetailerSlug } from '../types/index.js';

export const productsRouter = Router();

productsRouter.get('/categories', (_req, res) => {
  res.json({ categories: CATEGORIES });
});

productsRouter.get('/retailers', (_req, res) => {
  res.json({ retailers: adapterRegistry.getRetailerStatuses() });
});

productsRouter.get('/trending', async (_req, res, next) => {
  try {
    const items = await productService.getTrendingDeals();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

productsRouter.get('/autocomplete', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const suggestions = await productService.getAutocompleteSuggestions(q);
    res.json({ suggestions });
  } catch (err) {
    next(err);
  }
});

productsRouter.get('/search', optionalAuth, async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const brand = typeof req.query.brand === 'string' ? req.query.brand : undefined;
    const variant = typeof req.query.variant === 'string' ? req.query.variant : undefined;
    const retailer = typeof req.query.retailer === 'string' ? (req.query.retailer as RetailerSlug) : undefined;
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
    const minRating = req.query.minRating ? Number(req.query.minRating) : undefined;
    const inStockOnly = req.query.inStockOnly === 'true';
    const sort = typeof req.query.sort === 'string'
      ? (req.query.sort as 'relevance' | 'price_asc' | 'discount_desc' | 'rating_desc')
      : 'relevance';
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 12;

    const result = await productService.searchProducts({
      query: q,
      category,
      brand,
      variant,
      retailer,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      minRating: Number.isFinite(minRating) ? minRating : undefined,
      inStockOnly,
      sort,
      page: Number.isFinite(page) ? page : 1,
      limit: Number.isFinite(limit) ? limit : 12,
    });

    if (req.user && q) {
      await storageService.recordSearchHistory(req.user.id, q, 'keyword', result.total);
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

const resolveUrlSchema = z.object({
  url: z.string().min(1).max(2048),
});

productsRouter.post('/resolve-url', optionalAuth, async (req, res, next) => {
  try {
    const { url } = resolveUrlSchema.parse(req.body);
    const result = await productService.resolveProductUrl(url);

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    if (req.user) {
      await storageService.recordSearchHistory(req.user.id, url, 'url', result.product ? 1 : 0);
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

const compareSchema = z.object({
  productIds: z.array(z.string().min(1)).min(1).max(4),
});

productsRouter.post('/compare', optionalAuth, async (req, res, next) => {
  try {
    const { productIds } = compareSchema.parse(req.body);
    const products = (
      await Promise.all(productIds.map((id) => productService.getProductById(id)))
    ).filter((p): p is NonNullable<typeof p> => p !== null);

    if (products.length === 0) {
      res.status(404).json({ error: 'No matching products found for comparison.' });
      return;
    }

    if (req.user) {
      const primary = products[0];
      await storageService.recordComparisonHistory(
        req.user.id,
        products.map((p) => p.id),
        products.map((p) => p.title).join(' vs '),
        primary.bestRetailer,
        primary.lowestPrice
      );
    }

    res.json({ products });
  } catch (err) {
    next(err);
  }
});

productsRouter.get('/:id/price-history', async (req, res, next) => {
  try {
    const days = Math.min(365, Math.max(1, Number(req.query.days || 30)));
    const history = await productService.getProductPriceHistory(String(req.params.id), days);
    res.json(history);
  } catch (err) {
    next(err);
  }
});

productsRouter.get('/:id', async (req, res, next) => {
  try {
    const product = await productService.getProductById(String(req.params.id));
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
});
