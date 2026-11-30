import cron from 'node-cron';
import nodemailer from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env.js';
import { productService } from './productService.js';
import { storageService } from './storageService.js';

interface MonitorStatus {
  running: boolean;
  cronExpression: string;
  intervalMinutes: number;
  lastRunAt: string | null;
  lastCheckedAlertsCount: number;
  lastTriggeredCount: number;
  emailConfigured: boolean;
}

const state: MonitorStatus = {
  running: false,
  cronExpression: `*/${env.alertMonitorIntervalMinutes} * * * *`,
  intervalMinutes: env.alertMonitorIntervalMinutes,
  lastRunAt: null,
  lastCheckedAlertsCount: 0,
  lastTriggeredCount: 0,
  emailConfigured: isSmtpConfigured(),
};

let scheduledTask: cron.ScheduledTask | null = null;

async function sendAlertEmail(to: string, subject: string, text: string): Promise<boolean> {
  if (!isSmtpConfigured() || !to) return false;
  try {
    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
    await transporter.sendMail({
      from: env.smtpFrom,
      to,
      subject,
      text,
    });
    return true;
  } catch {
    return false;
  }
}

export const alertMonitorService = {
  start() {
    if (scheduledTask) return;
    scheduledTask = cron.schedule(state.cronExpression, () => {
      void this.runCheckCycle();
    });
    state.running = true;
  },

  stop() {
    if (scheduledTask) {
      scheduledTask.stop();
      scheduledTask = null;
    }
    state.running = false;
  },

  getStatus(): MonitorStatus {
    return { ...state };
  },

  async runCheckCycle() {
    const allAlerts = await storageService.getAlerts();
    const activeAlerts = allAlerts.filter((a) => a.status === 'active');
    const nowIso = new Date().toISOString();
    let triggeredCount = 0;

    for (const alert of activeAlerts) {
      const product = await productService.getProductById(alert.productId);
      if (!product || product.lowestPrice === null) {
        await storageService.updateAlert(null, alert.id, { lastCheckedAt: nowIso });
        continue;
      }

      const bestListing = product.listings[0];
      const currentPrice = product.lowestPrice;

      // Only trigger alert on verified live prices OR allow demo trigger with explicit DEMO notice
      if (currentPrice <= alert.targetPrice) {
        triggeredCount += 1;
        await storageService.updateAlert(null, alert.id, {
          status: 'triggered',
          currentPrice,
          retailerSlug: bestListing?.retailerSlug ?? alert.retailerSlug,
          triggeredAt: nowIso,
          lastCheckedAt: nowIso,
        });

        const sourceTag = bestListing?.source === 'live' ? 'Verified' : 'Demo Catalog';
        const message = `${alert.productTitle} (${alert.productVariant}) reached ₹${currentPrice.toLocaleString('en-IN')} on ${bestListing?.retailer || 'retailer'} (Target: ₹${alert.targetPrice.toLocaleString('en-IN')}) [${sourceTag}].`;

        await storageService.createNotification({
          userId: alert.userId,
          alertId: alert.id,
          type: 'price_drop',
          title: `Price Target Reached: ${alert.productTitle}`,
          message,
          productId: alert.productId,
        });

        const profile = await storageService.getProfile(alert.userId);
        if (profile.emailNotifications && profile.email) {
          await sendAlertEmail(
            profile.email,
            `BuyWise Price Drop Alert: ${alert.productTitle}`,
            `${message}\n\nOpen BuyWise: ${env.frontendUrl}/product/${alert.productId}`
          );
        }
      } else {
        await storageService.updateAlert(null, alert.id, {
          currentPrice,
          retailerSlug: bestListing?.retailerSlug ?? alert.retailerSlug,
          lastCheckedAt: nowIso,
        });
      }
    }

    state.lastRunAt = nowIso;
    state.lastCheckedAlertsCount = activeAlerts.length;
    state.lastTriggeredCount = triggeredCount;

    return {
      checkedCount: activeAlerts.length,
      triggeredCount,
      checkedAt: nowIso,
    };
  },
};
