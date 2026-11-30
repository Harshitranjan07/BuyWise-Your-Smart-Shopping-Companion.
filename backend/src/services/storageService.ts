import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isSupabaseConfigured } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import type {
  ComparisonHistoryItem,
  NotificationItem,
  PriceAlert,
  PriceObservation,
  RetailerSlug,
  SearchHistoryItem,
  UserProfile,
  WishlistItem,
} from '../types/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DB_PATH = path.resolve(__dirname, '../../../.buywise-local-db.json');

interface LocalUserAccount {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  createdAt: string;
}

interface LocalConversation {
  id: string;
  userId: string | null;
  title: string;
  productContextId: string | null;
  createdAt: string;
  updatedAt: string;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    createdAt: string;
  }>;
}

interface LocalDbState {
  users: LocalUserAccount[];
  sessions: Record<string, { userId: string; email: string; fullName: string; expiresAt: string }>;
  profiles: Record<string, UserProfile>;
  wishlists: WishlistItem[];
  priceAlerts: PriceAlert[];
  priceHistory: PriceObservation[];
  searchHistory: SearchHistoryItem[];
  comparisonHistory: ComparisonHistoryItem[];
  notifications: NotificationItem[];
  aiConversations: LocalConversation[];
}

const DEFAULT_DB: LocalDbState = {
  users: [],
  sessions: {},
  profiles: {},
  wishlists: [],
  priceAlerts: [],
  priceHistory: [],
  searchHistory: [],
  comparisonHistory: [],
  notifications: [],
  aiConversations: [],
};

let writeQueue = Promise.resolve();

async function readLocalDb(): Promise<LocalDbState> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDbState>;
    return {
      ...DEFAULT_DB,
      ...parsed,
      sessions: parsed.sessions || {},
      profiles: parsed.profiles || {},
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

async function mutateLocalDb<T>(mutator: (db: LocalDbState) => T | Promise<T>): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(async () => {
    const db = await readLocalDb();
    result = await mutator(db);
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  });
  await writeQueue;
  return result;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

export const storageService = {
  getStorageMode(): 'supabase' | 'local_dev' {
    return isSupabaseConfigured() ? 'supabase' : 'local_dev';
  },

  // --- Local Dev Auth (used ONLY when Supabase Auth is not configured) ---
  async registerLocalUser(email: string, password: string, fullName: string) {
    const normalizedEmail = email.trim().toLowerCase();
    return mutateLocalDb((db) => {
      const exists = db.users.find((u) => u.email === normalizedEmail);
      if (exists) {
        throw new Error('An account with this email already exists.');
      }
      const now = new Date().toISOString();
      const userId = crypto.randomUUID();
      const account: LocalUserAccount = {
        id: userId,
        email: normalizedEmail,
        passwordHash: hashPassword(password),
        fullName: fullName.trim() || normalizedEmail.split('@')[0],
        createdAt: now,
      };
      db.users.push(account);
      db.profiles[userId] = {
        id: userId,
        email: normalizedEmail,
        fullName: account.fullName,
        avatarUrl: null,
        emailNotifications: true,
        inAppNotifications: true,
        preferredCurrency: 'INR',
        createdAt: now,
        updatedAt: now,
      };
      const token = crypto.randomBytes(32).toString('hex');
      db.sessions[token] = {
        userId,
        email: normalizedEmail,
        fullName: account.fullName,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
      return { token, user: { id: userId, email: normalizedEmail, fullName: account.fullName } };
    });
  },

  async loginLocalUser(email: string, password: string) {
    const normalizedEmail = email.trim().toLowerCase();
    return mutateLocalDb((db) => {
      const account = db.users.find((u) => u.email === normalizedEmail);
      if (!account || !verifyPassword(password, account.passwordHash)) {
        throw new Error('Invalid email or password.');
      }
      const token = crypto.randomBytes(32).toString('hex');
      db.sessions[token] = {
        userId: account.id,
        email: account.email,
        fullName: account.fullName,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      };
      return { token, user: { id: account.id, email: account.email, fullName: account.fullName } };
    });
  },

  async getLocalSession(token: string) {
    const db = await readLocalDb();
    const session = db.sessions[token];
    if (!session) return null;
    if (new Date(session.expiresAt).getTime() < Date.now()) return null;
    return session;
  },

  async logoutLocalUser(token: string) {
    await mutateLocalDb((db) => {
      delete db.sessions[token];
    });
  },

  async resetLocalPassword(email: string, newPassword: string) {
    const normalizedEmail = email.trim().toLowerCase();
    return mutateLocalDb((db) => {
      const account = db.users.find((u) => u.email === normalizedEmail);
      if (!account) {
        throw new Error('No local account found with that email.');
      }
      account.passwordHash = hashPassword(newPassword);
      return true;
    });
  },

  // --- Profile ---
  async getProfile(userId: string, fallbackEmail = '', fallbackName = ''): Promise<UserProfile> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from('profiles').select('*').eq('id', userId).maybeSingle();
      if (data) {
        return {
          id: data.id,
          email: data.email,
          fullName: data.full_name || fallbackName || data.email.split('@')[0],
          avatarUrl: data.avatar_url,
          emailNotifications: data.email_notifications,
          inAppNotifications: data.in_app_notifications,
          preferredCurrency: 'INR',
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
      }
    }

    return mutateLocalDb((db) => {
      if (!db.profiles[userId]) {
        const now = new Date().toISOString();
        db.profiles[userId] = {
          id: userId,
          email: fallbackEmail,
          fullName: fallbackName || fallbackEmail.split('@')[0] || 'BuyWise User',
          avatarUrl: null,
          emailNotifications: true,
          inAppNotifications: true,
          preferredCurrency: 'INR',
          createdAt: now,
          updatedAt: now,
        };
      }
      return db.profiles[userId];
    });
  },

  async updateProfile(
    userId: string,
    patch: Partial<Pick<UserProfile, 'fullName' | 'avatarUrl' | 'emailNotifications' | 'inAppNotifications'>>,
    fallbackEmail = ''
  ): Promise<UserProfile> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('profiles')
        .upsert({
          id: userId,
          email: fallbackEmail,
          full_name: patch.fullName,
          avatar_url: patch.avatarUrl,
          email_notifications: patch.emailNotifications,
          in_app_notifications: patch.inAppNotifications,
        })
        .select('*')
        .single();
      if (!error && data) {
        return {
          id: data.id,
          email: data.email,
          fullName: data.full_name || '',
          avatarUrl: data.avatar_url,
          emailNotifications: data.email_notifications,
          inAppNotifications: data.in_app_notifications,
          preferredCurrency: 'INR',
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
      }
    }

    return mutateLocalDb((db) => {
      const existing = db.profiles[userId] || {
        id: userId,
        email: fallbackEmail,
        fullName: patch.fullName || 'BuyWise User',
        avatarUrl: null,
        emailNotifications: true,
        inAppNotifications: true,
        preferredCurrency: 'INR' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updated: UserProfile = {
        ...existing,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      db.profiles[userId] = updated;
      return updated;
    });
  },

  // --- Wishlists ---
  async getWishlist(userId: string): Promise<WishlistItem[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('wishlists')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((row) => ({
          id: row.id,
          userId: row.user_id,
          productId: row.product_id,
          productTitle: row.product_title,
          productBrand: row.product_brand || '',
          productVariant: row.product_variant || '',
          productImage: row.product_image,
          retailerSlug: row.retailer_slug,
          savedPrice: row.saved_price ? Number(row.saved_price) : null,
          productUrl: row.product_url,
          createdAt: row.created_at,
        }));
      }
    }
    const db = await readLocalDb();
    return db.wishlists
      .filter((w) => w.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async addToWishlist(item: Omit<WishlistItem, 'id' | 'createdAt'>): Promise<WishlistItem> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('wishlists')
        .upsert(
          {
            user_id: item.userId,
            product_id: item.productId,
            product_title: item.productTitle,
            product_brand: item.productBrand,
            product_variant: item.productVariant,
            product_image: item.productImage,
            retailer_slug: item.retailerSlug,
            saved_price: item.savedPrice,
            product_url: item.productUrl,
          },
          { onConflict: 'user_id,product_id' }
        )
        .select('*')
        .single();
      if (!error && data) {
        return {
          id: data.id,
          userId: data.user_id,
          productId: data.product_id,
          productTitle: data.product_title,
          productBrand: data.product_brand || '',
          productVariant: data.product_variant || '',
          productImage: data.product_image,
          retailerSlug: data.retailer_slug,
          savedPrice: data.saved_price ? Number(data.saved_price) : null,
          productUrl: data.product_url,
          createdAt: data.created_at,
        };
      }
    }

    return mutateLocalDb((db) => {
      const existing = db.wishlists.find(
        (w) => w.userId === item.userId && w.productId === item.productId
      );
      if (existing) return existing;
      const created: WishlistItem = {
        ...item,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      db.wishlists.push(created);
      return created;
    });
  },

  async removeFromWishlist(userId: string, wishlistIdOrProductId: string): Promise<boolean> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb
        .from('wishlists')
        .delete()
        .eq('user_id', userId)
        .or(`id.eq.${wishlistIdOrProductId},product_id.eq.${wishlistIdOrProductId}`);
      return true;
    }

    return mutateLocalDb((db) => {
      const before = db.wishlists.length;
      db.wishlists = db.wishlists.filter(
        (w) =>
          !(
            w.userId === userId &&
            (w.id === wishlistIdOrProductId || w.productId === wishlistIdOrProductId)
          )
      );
      return db.wishlists.length < before;
    });
  },

  // --- Price Alerts ---
  async getAlerts(userId?: string): Promise<PriceAlert[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      let query = sb.from('price_alerts').select('*').order('created_at', { ascending: false });
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (!error && data) {
        return data.map((row) => ({
          id: row.id,
          userId: row.user_id,
          productId: row.product_id,
          productTitle: row.product_title,
          productVariant: row.product_variant || '',
          productImage: row.product_image,
          targetPrice: Number(row.target_price),
          currentPrice: row.current_price ? Number(row.current_price) : null,
          retailerSlug: row.retailer_slug,
          status: row.status,
          triggeredAt: row.triggered_at,
          lastCheckedAt: row.last_checked_at,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        }));
      }
    }
    const db = await readLocalDb();
    return (userId ? db.priceAlerts.filter((a) => a.userId === userId) : db.priceAlerts).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  },

  async createAlert(
    input: Omit<PriceAlert, 'id' | 'createdAt' | 'updatedAt' | 'triggeredAt' | 'lastCheckedAt'>
  ): Promise<PriceAlert> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('price_alerts')
        .insert({
          user_id: input.userId,
          product_id: input.productId,
          product_title: input.productTitle,
          product_variant: input.productVariant,
          product_image: input.productImage,
          target_price: input.targetPrice,
          current_price: input.currentPrice,
          retailer_slug: input.retailerSlug,
          status: input.status,
        })
        .select('*')
        .single();
      if (!error && data) {
        return {
          id: data.id,
          userId: data.user_id,
          productId: data.product_id,
          productTitle: data.product_title,
          productVariant: data.product_variant || '',
          productImage: data.product_image,
          targetPrice: Number(data.target_price),
          currentPrice: data.current_price ? Number(data.current_price) : null,
          retailerSlug: data.retailer_slug,
          status: data.status,
          triggeredAt: data.triggered_at,
          lastCheckedAt: data.last_checked_at,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
      }
    }

    return mutateLocalDb((db) => {
      const now = new Date().toISOString();
      const created: PriceAlert = {
        ...input,
        id: crypto.randomUUID(),
        triggeredAt: input.status === 'triggered' ? now : null,
        lastCheckedAt: now,
        createdAt: now,
        updatedAt: now,
      };
      db.priceAlerts.push(created);
      return created;
    });
  },

  async updateAlert(
    userId: string | null,
    alertId: string,
    patch: Partial<Pick<PriceAlert, 'targetPrice' | 'status' | 'currentPrice' | 'retailerSlug' | 'triggeredAt' | 'lastCheckedAt'>>
  ): Promise<PriceAlert | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      let q = sb
        .from('price_alerts')
        .update({
          ...(patch.targetPrice !== undefined ? { target_price: patch.targetPrice } : {}),
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.currentPrice !== undefined ? { current_price: patch.currentPrice } : {}),
          ...(patch.retailerSlug !== undefined ? { retailer_slug: patch.retailerSlug } : {}),
          ...(patch.triggeredAt !== undefined ? { triggered_at: patch.triggeredAt } : {}),
          ...(patch.lastCheckedAt !== undefined ? { last_checked_at: patch.lastCheckedAt } : {}),
        })
        .eq('id', alertId);
      if (userId) q = q.eq('user_id', userId);
      const { data, error } = await q.select('*').maybeSingle();
      if (!error && data) {
        return {
          id: data.id,
          userId: data.user_id,
          productId: data.product_id,
          productTitle: data.product_title,
          productVariant: data.product_variant || '',
          productImage: data.product_image,
          targetPrice: Number(data.target_price),
          currentPrice: data.current_price ? Number(data.current_price) : null,
          retailerSlug: data.retailer_slug,
          status: data.status,
          triggeredAt: data.triggered_at,
          lastCheckedAt: data.last_checked_at,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
      }
    }

    return mutateLocalDb((db) => {
      const idx = db.priceAlerts.findIndex(
        (a) => a.id === alertId && (userId === null || a.userId === userId)
      );
      if (idx === -1) return null;
      const updated: PriceAlert = {
        ...db.priceAlerts[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      db.priceAlerts[idx] = updated;
      return updated;
    });
  },

  async deleteAlert(userId: string, alertId: string): Promise<boolean> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('price_alerts').delete().eq('id', alertId).eq('user_id', userId);
      return true;
    }

    return mutateLocalDb((db) => {
      const before = db.priceAlerts.length;
      db.priceAlerts = db.priceAlerts.filter((a) => !(a.id === alertId && a.userId === userId));
      return db.priceAlerts.length < before;
    });
  },

  // --- Notifications ---
  async getNotifications(userId: string): Promise<NotificationItem[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((r) => ({
          id: r.id,
          userId: r.user_id,
          alertId: r.alert_id,
          type: r.type,
          title: r.title,
          message: r.message,
          productId: r.product_id,
          isRead: r.is_read,
          createdAt: r.created_at,
        }));
      }
    }
    const db = await readLocalDb();
    return db.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createNotification(input: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>): Promise<NotificationItem> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('notifications')
        .insert({
          user_id: input.userId,
          alert_id: input.alertId,
          type: input.type,
          title: input.title,
          message: input.message,
          product_id: input.productId,
        })
        .select('*')
        .single();
      if (!error && data) {
        return {
          id: data.id,
          userId: data.user_id,
          alertId: data.alert_id,
          type: data.type,
          title: data.title,
          message: data.message,
          productId: data.product_id,
          isRead: data.is_read,
          createdAt: data.created_at,
        };
      }
    }
    return mutateLocalDb((db) => {
      const item: NotificationItem = {
        ...input,
        id: crypto.randomUUID(),
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      db.notifications.push(item);
      return item;
    });
  },

  async markNotificationRead(userId: string, id: string): Promise<boolean> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('notifications').update({ is_read: true }).eq('id', id).eq('user_id', userId);
      return true;
    }
    return mutateLocalDb((db) => {
      const item = db.notifications.find((n) => n.id === id && n.userId === userId);
      if (!item) return false;
      item.isRead = true;
      return true;
    });
  },

  // --- Price History (Observed only — never synthetic) ---
  async recordPriceObservation(obs: Omit<PriceObservation, 'id'>): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('price_history').insert({
        product_id: obs.productId,
        retailer_slug: obs.retailerSlug,
        price: obs.price,
        original_price: obs.originalPrice,
        currency: obs.currency,
        source: obs.source,
        observed_at: obs.observedAt,
      });
      return;
    }

    await mutateLocalDb((db) => {
      // Deduplicate observations within 15 minutes for same product + retailer + price
      const obsTime = new Date(obs.observedAt).getTime();
      const duplicate = db.priceHistory.find(
        (p) =>
          p.productId === obs.productId &&
          p.retailerSlug === obs.retailerSlug &&
          p.price === obs.price &&
          Math.abs(new Date(p.observedAt).getTime() - obsTime) < 15 * 60 * 1000
      );
      if (!duplicate) {
        db.priceHistory.push({ ...obs, id: crypto.randomUUID() });
      }
    });
  },

  async getPriceHistory(productId: string, days: number): Promise<PriceObservation[]> {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('price_history')
        .select('*')
        .eq('product_id', productId)
        .gte('observed_at', cutoff)
        .order('observed_at', { ascending: true });
      if (!error && data) {
        return data.map((r) => ({
          id: r.id,
          productId: r.product_id,
          retailerSlug: r.retailer_slug as RetailerSlug,
          price: Number(r.price),
          originalPrice: r.original_price ? Number(r.original_price) : null,
          currency: 'INR',
          source: r.source,
          observedAt: r.observed_at,
        }));
      }
    }
    const db = await readLocalDb();
    return db.priceHistory
      .filter((p) => p.productId === productId && p.observedAt >= cutoff)
      .sort((a, b) => a.observedAt.localeCompare(b.observedAt));
  },

  // --- Search & Comparison History ---
  async recordSearchHistory(
    userId: string,
    query: string,
    mode: 'keyword' | 'url',
    resultsCount: number
  ): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('search_history').insert({
        user_id: userId,
        query,
        mode,
        results_count: resultsCount,
      });
      return;
    }
    await mutateLocalDb((db) => {
      db.searchHistory.unshift({
        id: crypto.randomUUID(),
        userId,
        query,
        mode,
        resultsCount,
        createdAt: new Date().toISOString(),
      });
      db.searchHistory = db.searchHistory.slice(0, 100);
    });
  },

  async getSearchHistory(userId: string): Promise<SearchHistoryItem[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('search_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);
      if (!error && data) {
        return data.map((r) => ({
          id: r.id,
          userId: r.user_id,
          query: r.query,
          mode: r.mode,
          resultsCount: r.results_count,
          createdAt: r.created_at,
        }));
      }
    }
    const db = await readLocalDb();
    return db.searchHistory.filter((s) => s.userId === userId).slice(0, 20);
  },

  async recordComparisonHistory(
    userId: string,
    productIds: string[],
    title: string,
    bestRetailer: string | null,
    lowestPrice: number | null
  ): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('comparison_history').insert({
        user_id: userId,
        product_ids: productIds,
        title,
        best_retailer: bestRetailer,
        lowest_price: lowestPrice,
      });
      return;
    }
    await mutateLocalDb((db) => {
      db.comparisonHistory.unshift({
        id: crypto.randomUUID(),
        userId,
        productIds,
        title,
        bestRetailer,
        lowestPrice,
        createdAt: new Date().toISOString(),
      });
      db.comparisonHistory = db.comparisonHistory.slice(0, 50);
    });
  },

  async getComparisonHistory(userId: string): Promise<ComparisonHistoryItem[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('comparison_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);
      if (!error && data) {
        return data.map((r) => ({
          id: r.id,
          userId: r.user_id,
          productIds: r.product_ids,
          title: r.title,
          bestRetailer: r.best_retailer,
          lowestPrice: r.lowest_price ? Number(r.lowest_price) : null,
          createdAt: r.created_at,
        }));
      }
    }
    const db = await readLocalDb();
    return db.comparisonHistory.filter((c) => c.userId === userId).slice(0, 20);
  },

  // --- AI Conversations ---
  async saveAiExchange(
    userId: string | null,
    conversationId: string | null,
    userMessage: string,
    assistantMessage: string,
    productContextId?: string | null
  ): Promise<string> {
    const convId = conversationId || crypto.randomUUID();
    const sb = getSupabaseAdmin();
    if (sb && userId) {
      await sb.from('ai_conversations').upsert({
        id: convId,
        user_id: userId,
        title: userMessage.slice(0, 60),
        product_context_id: productContextId || null,
      });
      await sb.from('ai_messages').insert([
        { conversation_id: convId, role: 'user', content: userMessage },
        { conversation_id: convId, role: 'assistant', content: assistantMessage },
      ]);
      return convId;
    }

    await mutateLocalDb((db) => {
      const now = new Date().toISOString();
      let conv = db.aiConversations.find((c) => c.id === convId);
      if (!conv) {
        conv = {
          id: convId,
          userId,
          title: userMessage.slice(0, 60),
          productContextId: productContextId || null,
          createdAt: now,
          updatedAt: now,
          messages: [],
        };
        db.aiConversations.unshift(conv);
      }
      conv.updatedAt = now;
      conv.messages.push(
        { id: crypto.randomUUID(), role: 'user', content: userMessage, createdAt: now },
        { id: crypto.randomUUID(), role: 'assistant', content: assistantMessage, createdAt: now }
      );
    });
    return convId;
  },

  async getAiConversations(userId: string) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('ai_conversations')
        .select('*, ai_messages(*)')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
        .limit(10);
      if (data) return data;
    }
    const db = await readLocalDb();
    return db.aiConversations.filter((c) => c.userId === userId).slice(0, 10);
  },
};
