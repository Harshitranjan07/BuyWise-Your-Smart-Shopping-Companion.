import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  alertMonitorIntervalMinutes: Math.max(1, Number(process.env.ALERT_MONITOR_INTERVAL_MINUTES || 15)),

  supabaseUrl: process.env.SUPABASE_URL?.trim() || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY?.trim() || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '',

  openaiApiKey: process.env.OPENAI_API_KEY?.trim() || '',
  openaiBaseUrl: (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/$/, ''),
  openaiModel: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',

  smtpHost: process.env.SMTP_HOST?.trim() || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER?.trim() || '',
  smtpPass: process.env.SMTP_PASS?.trim() || '',
  smtpFrom: process.env.SMTP_FROM?.trim() || 'alerts@buywise.in',

  retailers: {
    amazon: {
      accessKey: process.env.AMAZON_PAAPI_ACCESS_KEY?.trim() || '',
      secretKey: process.env.AMAZON_PAAPI_SECRET_KEY?.trim() || '',
      partnerTag: process.env.AMAZON_PAAPI_PARTNER_TAG?.trim() || '',
      host: process.env.AMAZON_PAAPI_HOST?.trim() || 'webservices.amazon.in',
    },
    flipkart: {
      affiliateId: process.env.FLIPKART_AFFILIATE_ID?.trim() || '',
      affiliateToken: process.env.FLIPKART_AFFILIATE_TOKEN?.trim() || '',
    },
    myntra: {
      apiKey: process.env.MYNTRA_API_KEY?.trim() || '',
      endpoint: process.env.MYNTRA_API_ENDPOINT?.trim() || '',
    },
    croma: {
      apiKey: process.env.CROMA_API_KEY?.trim() || '',
      endpoint: process.env.CROMA_API_ENDPOINT?.trim() || '',
    },
    relianceDigital: {
      apiKey: process.env.RELIANCE_DIGITAL_API_KEY?.trim() || '',
      endpoint: process.env.RELIANCE_DIGITAL_API_ENDPOINT?.trim() || '',
    },
    tatacliq: {
      apiKey: process.env.TATACLIQ_API_KEY?.trim() || '',
      endpoint: process.env.TATACLIQ_API_ENDPOINT?.trim() || '',
    },
  },
};

export function isSupabaseConfigured(): boolean {
  return Boolean(env.supabaseUrl && (env.supabaseServiceRoleKey || env.supabaseAnonKey));
}

export function isOpenAIConfigured(): boolean {
  return Boolean(env.openaiApiKey);
}

export function isSmtpConfigured(): boolean {
  return Boolean(env.smtpHost && env.smtpUser && env.smtpPass);
}
