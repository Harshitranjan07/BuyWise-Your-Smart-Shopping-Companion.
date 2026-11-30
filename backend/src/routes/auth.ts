import { Router } from 'express';
import { z } from 'zod';
import { isSupabaseConfigured } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { storageService } from '../services/storageService.js';

export const authRouter = Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(1).max(80).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const resetSchema = z.object({
  email: z.string().email(),
  newPassword: z.string().min(6),
});

authRouter.get('/mode', (_req, res) => {
  res.json({
    mode: isSupabaseConfigured() ? 'supabase' : 'local_dev',
    googleAuthConfigured: false,
  });
});

authRouter.post('/signup', authRateLimiter, async (req, res, next) => {
  try {
    if (isSupabaseConfigured()) {
      res.status(400).json({
        error: 'Supabase Auth is active. Please sign up via the Supabase client on the frontend.',
      });
      return;
    }
    const body = signupSchema.parse(req.body);
    const result = await storageService.registerLocalUser(
      body.email,
      body.password,
      body.fullName || body.email.split('@')[0]
    );
    res.status(201).json({ ...result, mode: 'local_dev' });
  } catch (err) {
    if (err instanceof Error && err.message.includes('already exists')) {
      res.status(409).json({ error: err.message });
      return;
    }
    next(err);
  }
});

authRouter.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    if (isSupabaseConfigured()) {
      res.status(400).json({
        error: 'Supabase Auth is active. Please sign in via the Supabase client on the frontend.',
      });
      return;
    }
    const body = loginSchema.parse(req.body);
    const result = await storageService.loginLocalUser(body.email, body.password);
    res.json({ ...result, mode: 'local_dev' });
  } catch (err) {
    if (err instanceof Error && err.message.includes('Invalid')) {
      res.status(401).json({ error: err.message });
      return;
    }
    next(err);
  }
});

authRouter.post('/logout', async (req, res) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '').trim() || '';
  if (token && !isSupabaseConfigured()) {
    await storageService.logoutLocalUser(token);
  }
  res.json({ ok: true });
});

authRouter.post('/reset-password', authRateLimiter, async (req, res, next) => {
  try {
    if (isSupabaseConfigured()) {
      res.status(400).json({ error: 'Use Supabase password reset flow.' });
      return;
    }
    const body = resetSchema.parse(req.body);
    await storageService.resetLocalPassword(body.email, body.newPassword);
    res.json({ ok: true, message: 'Local dev password updated. You can now sign in.' });
  } catch (err) {
    if (err instanceof Error && err.message.includes('No local account')) {
      res.status(404).json({ error: err.message });
      return;
    }
    next(err);
  }
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const profile = await storageService.getProfile(
    req.user!.id,
    req.user!.email,
    req.user!.fullName
  );
  res.json({ user: req.user, profile });
});
