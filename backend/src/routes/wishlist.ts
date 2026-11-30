import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { productService } from '../services/productService.js';
import { storageService } from '../services/storageService.js';

export const wishlistRouter = Router();

wishlistRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const items = await storageService.getWishlist(req.user!.id);
    // Enrich with latest catalog prices so price changes are visible
    const enriched = await Promise.all(
      items.map(async (item) => {
        const currentProduct = await productService.getProductById(item.productId);
        const currentPrice = currentProduct?.lowestPrice ?? item.savedPrice;
        const priceDelta =
          currentPrice !== null && item.savedPrice !== null ? currentPrice - item.savedPrice : 0;
        return {
          ...item,
          currentPrice,
          priceDelta,
          bestRetailer: currentProduct?.bestRetailer ?? null,
          bestUrl: currentProduct?.listings[0]?.productUrl ?? item.productUrl,
        };
      })
    );
    res.json({ items: enriched });
  } catch (err) {
    next(err);
  }
});

const addWishlistSchema = z.object({
  productId: z.string().min(1),
});

wishlistRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    const { productId } = addWishlistSchema.parse(req.body);
    const product = await productService.getProductById(productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const item = await storageService.addToWishlist({
      userId: req.user!.id,
      productId: product.id,
      productTitle: product.title,
      productBrand: product.brand,
      productVariant: product.variant,
      productImage: product.imageUrl,
      retailerSlug: product.bestRetailerSlug,
      savedPrice: product.lowestPrice,
      productUrl: product.listings[0]?.productUrl ?? null,
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

wishlistRouter.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    await storageService.removeFromWishlist(req.user!.id, String(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
