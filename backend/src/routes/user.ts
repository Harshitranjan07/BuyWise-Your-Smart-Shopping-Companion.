import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { alertMonitorService } from '../services/alertMonitorService.js';
import { storageService } from '../services/storageService.js';

export const userRouter = Router();

userRouter.get('/profile', requireAuth, async (req, res, next) => {
  try {
    const profile = await storageService.getProfile(
      req.user!.id,
      req.user!.email,
      req.user!.fullName
    );
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

const updateProfileSchema = z.object({
  fullName: z.string().min(1).max(80).optional(),
  avatarUrl: z.string().url().nullable().optional(),
  emailNotifications: z.boolean().optional(),
  inAppNotifications: z.boolean().optional(),
});

userRouter.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const body = updateProfileSchema.parse(req.body);
    const profile = await storageService.updateProfile(req.user!.id, body, req.user!.email);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

userRouter.get('/dashboard', requireAuth, async (req, res, next) => {
  try {
    const [profile, wishlist, alerts, searchHistory, comparisonHistory, notifications] =
      await Promise.all([
        storageService.getProfile(req.user!.id, req.user!.email, req.user!.fullName),
        storageService.getWishlist(req.user!.id),
        storageService.getAlerts(req.user!.id),
        storageService.getSearchHistory(req.user!.id),
        storageService.getComparisonHistory(req.user!.id),
        storageService.getNotifications(req.user!.id),
      ]);

    res.json({
      profile,
      summary: {
        wishlistCount: wishlist.length,
        activeAlertsCount: alerts.filter((a) => a.status === 'active').length,
        triggeredAlertsCount: alerts.filter((a) => a.status === 'triggered').length,
        unreadNotificationsCount: notifications.filter((n) => !n.isRead).length,
      },
      wishlist,
      alerts,
      searchHistory,
      comparisonHistory,
      notifications: notifications.slice(0, 10),
      monitor: alertMonitorService.getStatus(),
    });
  } catch (err) {
    next(err);
  }
});

userRouter.get('/notifications', requireAuth, async (req, res, next) => {
  try {
    const notifications = await storageService.getNotifications(req.user!.id);
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
});

userRouter.put('/notifications/:id/read', requireAuth, async (req, res, next) => {
  try {
    await storageService.markNotificationRead(req.user!.id, String(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
