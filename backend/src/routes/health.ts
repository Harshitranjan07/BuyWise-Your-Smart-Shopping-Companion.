import { Router } from 'express';
import { adapterRegistry } from '../adapters/AdapterRegistry.js';
import { isOpenAIConfigured, isSmtpConfigured, isSupabaseConfigured } from '../config/env.js';
import { alertMonitorService } from '../services/alertMonitorService.js';
import { storageService } from '../services/storageService.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const retailers = adapterRegistry.getRetailerStatuses();
  const anyLiveRetailer = retailers.some((r) => r.status === 'live');

  res.json({
    status: 'ok',
    service: 'BuyWise API',
    timestamp: new Date().toISOString(),
    integrations: {
      storageMode: storageService.getStorageMode(),
      supabaseConfigured: isSupabaseConfigured(),
      openaiConfigured: isOpenAIConfigured(),
      smtpConfigured: isSmtpConfigured(),
      liveRetailersCount: retailers.filter((r) => r.status === 'live').length,
      demoRetailersCount: retailers.filter((r) => r.status === 'demo').length,
      catalogMode: anyLiveRetailer ? 'hybrid' : 'demo',
    },
    alertMonitor: alertMonitorService.getStatus(),
    retailers,
  });
});
