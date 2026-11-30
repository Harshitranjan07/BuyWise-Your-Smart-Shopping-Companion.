import type {
  AiRecommendationResult,
  CanonicalProduct,
  CategoryMeta,
  MonitorStatus,
  NotificationItem,
  PriceAlert,
  PriceHistoryResponse,
  RetailerInfo,
  UniversalStoreLink,
  UserProfile,
  WishlistItem,
} from '@/types';
import { getApiBaseUrl } from './utils';
import { staticDemoFallback } from './staticDemoFallback';

const TOKEN_STORAGE_KEY = 'buywise_auth_token';

export function getStoredAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredAuthToken();
  const headers = new Headers(init?.headers || {});
  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`BACKEND_UNAVAILABLE (${res.status})`);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

async function withFallback<T>(remote: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  const isStaticHost =
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('github.io') &&
    !getApiBaseUrl();
  if (isStaticHost) {
    return fallback();
  }
  try {
    return await remote();
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('BACKEND_UNAVAILABLE') || msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      return fallback();
    }
    throw err;
  }
}

export interface SearchResponse {
  items: CanonicalProduct[];
  total: number;
  exactMatchFound: boolean;
  relatedSuggestions: CanonicalProduct[];
  openCatalogResults: CanonicalProduct[];
  universalStoreLinks: UniversalStoreLink[];
  parsedIntent?: {
    normalizedQuery: string;
    brand: string | null;
    storage: string | null;
    ram: string | null;
    size: string | null;
    color: string | null;
  };
  page: number;
  limit: number;
  totalPages: number;
  facets: {
    brands: string[];
    variants: string[];
    categories: CategoryMeta[];
    retailers: RetailerInfo[];
  };
}

export interface HealthResponse {
  status: string;
  integrations: {
    storageMode: 'supabase' | 'local_dev';
    supabaseConfigured: boolean;
    openaiConfigured: boolean;
    smtpConfigured: boolean;
    liveRetailersCount: number;
    demoRetailersCount: number;
    catalogMode: 'live' | 'hybrid' | 'demo';
  };
  alertMonitor: MonitorStatus;
  retailers: RetailerInfo[];
}

export const api = {
  getHealth: () => withFallback(() => apiFetch<HealthResponse>('/api/health'), staticDemoFallback.getHealth),

  searchProducts: (params: Record<string, string | number | boolean | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '' && v !== 'all') {
        sp.set(k, String(v));
      }
    }
    return withFallback(
      () => apiFetch<SearchResponse>(`/api/products/search?${sp.toString()}`),
      () => staticDemoFallback.searchProducts(params)
    );
  },

  getAutocomplete: (q: string) =>
    withFallback(
      () =>
        apiFetch<{
          suggestions: Array<{
            id: string;
            title: string;
            brand: string;
            variant: string;
            categorySlug: string;
            imageUrl: string | null;
            lowestPrice: number | null;
            source: 'live' | 'demo';
          }>;
        }>(`/api/products/autocomplete?q=${encodeURIComponent(q)}`),
      () => staticDemoFallback.getAutocomplete(q)
    ),

  getCategories: () =>
    withFallback(() => apiFetch<{ categories: CategoryMeta[] }>('/api/products/categories'), staticDemoFallback.getCategories),
  getRetailers: () =>
    withFallback(() => apiFetch<{ retailers: RetailerInfo[] }>('/api/products/retailers'), staticDemoFallback.getRetailers),
  getTrending: () =>
    withFallback(() => apiFetch<{ items: CanonicalProduct[] }>('/api/products/trending'), staticDemoFallback.getTrending),
  getProduct: (id: string) =>
    withFallback(
      () => apiFetch<{ product: CanonicalProduct }>(`/api/products/${encodeURIComponent(id)}`),
      () => staticDemoFallback.getProduct(id)
    ),
  compareProducts: (productIds: string[]) =>
    withFallback(
      () =>
        apiFetch<{ products: CanonicalProduct[] }>('/api/products/compare', {
          method: 'POST',
          body: JSON.stringify({ productIds }),
        }),
      () => staticDemoFallback.compareProducts(productIds)
    ),
  resolveUrl: (url: string) =>
    withFallback(
      () =>
        apiFetch<{
          success: boolean;
          error?: string;
          notice?: string | null;
          universalStoreLinks?: UniversalStoreLink[];
          parsed?: { retailerName?: string; retailerSlug?: string; productIdentifier?: string; normalizedUrl?: string };
          product?: CanonicalProduct;
        }>('/api/products/resolve-url', {
          method: 'POST',
          body: JSON.stringify({ url }),
        }),
      () => staticDemoFallback.resolveUrl(url)
    ),
  getPriceHistory: (id: string, days = 30) =>
    withFallback(
      () => apiFetch<PriceHistoryResponse>(`/api/products/${encodeURIComponent(id)}/price-history?days=${days}`),
      () => staticDemoFallback.getPriceHistory(id, days)
    ),

  getRecommendation: (productId: string) =>
    withFallback(
      () =>
        apiFetch<{ recommendation: AiRecommendationResult }>('/api/ai/recommend', {
          method: 'POST',
          body: JSON.stringify({ productId }),
        }),
      () => staticDemoFallback.getRecommendation(productId)
    ),

  sendChat: (payload: {
    message: string;
    productId?: string;
    conversationId?: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) =>
    withFallback(
      () =>
        apiFetch<{
          conversationId: string;
          reply: string;
          mode: 'llm' | 'deterministic_fallback';
          referencedProducts: Array<{
            id: string;
            title: string;
            variant: string;
            lowestPrice: number | null;
            bestRetailer: string | null;
          }>;
        }>('/api/ai/chat', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      () => staticDemoFallback.sendChat(payload)
    ),

  getAuthMode: () =>
    withFallback(() => apiFetch<{ mode: 'supabase' | 'local_dev'; googleAuthConfigured: boolean }>('/api/auth/mode'), staticDemoFallback.getAuthMode),
  localSignup: (payload: { email: string; password: string; fullName?: string }) =>
    apiFetch<{ token: string; user: { id: string; email: string; fullName: string } }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  localLogin: (payload: { email: string; password: string }) =>
    apiFetch<{ token: string; user: { id: string; email: string; fullName: string } }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  localResetPassword: (payload: { email: string; newPassword: string }) =>
    apiFetch<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => apiFetch<{ user: { id: string; email: string; fullName: string }; profile: UserProfile }>('/api/auth/me'),

  getMonitorStatus: () =>
    withFallback(() => apiFetch<{ monitor: MonitorStatus }>('/api/alerts/monitor-status'), staticDemoFallback.getMonitorStatus),
  runAlertCheck: () => apiFetch<{ summary: { checkedCount: number; triggeredCount: number; checkedAt: string }; monitor: MonitorStatus }>('/api/alerts/run-check', { method: 'POST' }),
  getAlerts: () =>
    withFallback(() => apiFetch<{ alerts: PriceAlert[]; monitor: MonitorStatus }>('/api/alerts'), staticDemoFallback.getAlerts),
  createAlert: (payload: { productId: string; targetPrice: number }) =>
    withFallback(
      () => apiFetch<{ alert: PriceAlert }>('/api/alerts', { method: 'POST', body: JSON.stringify(payload) }),
      () => staticDemoFallback.createAlert(payload)
    ),
  updateAlert: (id: string, payload: { targetPrice?: number; status?: 'active' | 'paused' }) =>
    apiFetch<{ alert: PriceAlert }>(`/api/alerts/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAlert: (id: string) =>
    withFallback(
      () => apiFetch<{ ok: boolean }>(`/api/alerts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => staticDemoFallback.deleteAlert(id)
    ),

  getWishlist: () =>
    withFallback(() => apiFetch<{ items: WishlistItem[] }>('/api/wishlist'), staticDemoFallback.getWishlist),
  addToWishlist: (productId: string) =>
    withFallback(
      () => apiFetch<{ item: WishlistItem }>('/api/wishlist', { method: 'POST', body: JSON.stringify({ productId }) }),
      () => staticDemoFallback.addToWishlist(productId)
    ),
  removeFromWishlist: (id: string) =>
    withFallback(
      () => apiFetch<{ ok: boolean }>(`/api/wishlist/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => staticDemoFallback.removeFromWishlist(id)
    ),

  getDashboard: () =>
    withFallback(
      () =>
        apiFetch<{
          profile: UserProfile;
          summary: {
            wishlistCount: number;
            activeAlertsCount: number;
            triggeredAlertsCount: number;
            unreadNotificationsCount: number;
          };
          wishlist: WishlistItem[];
          alerts: PriceAlert[];
          searchHistory: Array<{ id: string; query: string; mode: string; resultsCount: number; createdAt: string }>;
          comparisonHistory: Array<{ id: string; productIds: string[]; title: string; bestRetailer: string | null; lowestPrice: number | null; createdAt: string }>;
          notifications: NotificationItem[];
          monitor: MonitorStatus;
        }>('/api/user/dashboard'),
      staticDemoFallback.getDashboard
    ),

  getNotifications: () =>
    withFallback(() => apiFetch<{ notifications: NotificationItem[] }>('/api/user/notifications'), staticDemoFallback.getNotifications),
  markNotificationRead: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/user/notifications/${encodeURIComponent(id)}/read`, { method: 'PUT' }),
  updateProfile: (payload: Partial<Pick<UserProfile, 'fullName' | 'emailNotifications' | 'inAppNotifications'>>) =>
    apiFetch<{ profile: UserProfile }>('/api/user/profile', { method: 'PUT', body: JSON.stringify(payload) }),
};
