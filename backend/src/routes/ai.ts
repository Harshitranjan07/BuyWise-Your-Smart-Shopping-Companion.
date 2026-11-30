import { Router } from 'express';
import { z } from 'zod';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { aiService } from '../services/aiService.js';
import { storageService } from '../services/storageService.js';

export const aiRouter = Router();

const recommendSchema = z.object({
  productId: z.string().min(1),
});

aiRouter.post('/recommend', aiRateLimiter, async (req, res, next) => {
  try {
    const { productId } = recommendSchema.parse(req.body);
    const recommendation = await aiService.recommendForProduct(productId);
    if (!recommendation) {
      res.status(404).json({ error: 'Product not found for recommendation.' });
      return;
    }
    res.json({ recommendation });
  } catch (err) {
    next(err);
  }
});

const chatSchema = z.object({
  message: z.string().min(1).max(1500),
  productId: z.string().optional(),
  conversationId: z.string().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      })
    )
    .max(20)
    .optional(),
});

aiRouter.post('/chat', aiRateLimiter, optionalAuth, async (req, res, next) => {
  try {
    const body = chatSchema.parse(req.body);
    const result = await aiService.chat({
      message: body.message,
      productId: body.productId,
      conversationId: body.conversationId,
      userId: req.user?.id ?? null,
      history: body.history,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

aiRouter.get('/conversations', requireAuth, async (req, res, next) => {
  try {
    const conversations = await storageService.getAiConversations(req.user!.id);
    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});
