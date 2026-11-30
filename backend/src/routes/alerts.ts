import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { alertMonitorService } from '../services/alertMonitorService.js';
import { productService } from '../services/productService.js';
import { storageService } from '../services/storageService.js';

export const alertsRouter = Router();

alertsRouter.get('/monitor-status', (_req, res) => {
  res.json({ monitor: alertMonitorService.getStatus() });
});

alertsRouter.post('/run-check', requireAuth, async (_req, res, next) => {
  try {
    const summary = await alertMonitorService.runCheckCycle();
    res.json({ summary, monitor: alertMonitorService.getStatus() });
  } catch (err) {
    next(err);
  }
});

alertsRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const alerts = await storageService.getAlerts(req.user!.id);
    res.json({ alerts, monitor: alertMonitorService.getStatus() });
  } catch (err) {
    next(err);
  }
});

const createAlertSchema = z.object({
  productId: z.string().min(1),
  targetPrice: z.number().positive(),
});

alertsRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    const { productId, targetPrice } = createAlertSchema.parse(req.body);
    const product = await productService.getProductById(productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const currentPrice = product.lowestPrice;
    const isAlreadyMet = currentPrice !== null && currentPrice <= targetPrice;

    const alert = await storageService.createAlert({
      userId: req.user!.id,
      productId: product.id,
      productTitle: product.title,
      productVariant: product.variant,
      productImage: product.imageUrl,
      targetPrice,
      currentPrice,
      retailerSlug: product.bestRetailerSlug,
      status: isAlreadyMet ? 'triggered' : 'active',
    });

    await storageService.createNotification({
      userId: req.user!.id,
      alertId: alert.id,
      type: isAlreadyMet ? 'price_drop' : 'alert_created',
      title: isAlreadyMet
        ? `Target Already Reached: ${product.title}`
        : `Price Alert Active: ${product.title}`,
      message: isAlreadyMet
        ? `${product.title} is currently ₹${currentPrice?.toLocaleString('en-IN')} on ${product.bestRetailer}, matching your target of ₹${targetPrice.toLocaleString('en-IN')}.`
        : `Monitoring ${product.title} (${product.variant}). We will notify you when price drops to ₹${targetPrice.toLocaleString('en-IN')} or below.`,
      productId: product.id,
    });

    res.status(201).json({ alert });
  } catch (err) {
    next(err);
  }
});

const updateAlertSchema = z.object({
  targetPrice: z.number().positive().optional(),
  status: z.enum(['active', 'paused']).optional(),
});

alertsRouter.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const patch = updateAlertSchema.parse(req.body);
    const updated = await storageService.updateAlert(req.user!.id, String(req.params.id), patch);
    if (!updated) {
      res.status(404).json({ error: 'Price alert not found.' });
      return;
    }
    res.json({ alert: updated });
  } catch (err) {
    next(err);
  }
});

alertsRouter.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const deleted = await storageService.deleteAlert(req.user!.id, String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Price alert not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
