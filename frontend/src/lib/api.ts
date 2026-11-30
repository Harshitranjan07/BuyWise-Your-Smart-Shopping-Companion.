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

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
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
  getHealth: () => apiFetch<HealthResponse>('/api/health'),

  searchProducts: (params: Record<string, string | number | boolean | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '' && v !== 'all') {
        sp.set(k, String(v));
      }
    }
    return apiFetch<SearchResponse>(`/api/products/search?${sp.toString()}`);
  },

  getAutocomplete: (q: string) =>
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

  getCategories: () => apiFetch<{ categories: CategoryMeta[] }>('/api/products/categories'),
  getRetailers: () => apiFetch<{ retailers: RetailerInfo[] }>('/api/products/retailers'),
  getTrending: () => apiFetch<{ items: CanonicalProduct[] }>('/api/products/trending'),
  getProduct: (id: string) => apiFetch<{ product: CanonicalProduct }>(`/api/products/${encodeURIComponent(id)}`),
  compareProducts: (productIds: string[]) =>
    apiFetch<{ products: CanonicalProduct[] }>('/api/products/compare', {
      method: 'POST',
      body: JSON.stringify({ productIds }),
    }),
  resolveUrl: (url: string) =>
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
  getPriceHistory: (id: string, days = 30) =>
    apiFetch<PriceHistoryResponse>(`/api/products/${encodeURIComponent(id)}/price-history?days=${days}`),

  getRecommendation: (productId: string) =>
    apiFetch<{ recommendation: AiRecommendationResult }>('/api/ai/recommend', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }),

  sendChat: (payload: {
    message: string;
    productId?: string;
    conversationId?: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) =>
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

  getAuthMode: () => apiFetch<{ mode: 'supabase' | 'local_dev'; googleAuthConfigured: boolean }>('/api/auth/mode'),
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

  getMonitorStatus: () => apiFetch<{ monitor: MonitorStatus }>('/api/alerts/monitor-status'),
  runAlertCheck: () => apiFetch<{ summary: { checkedCount: number; triggeredCount: number; checkedAt: string }; monitor: MonitorStatus }>('/api/alerts/run-check', { method: 'POST' }),
  getAlerts: () => apiFetch<{ alerts: PriceAlert[]; monitor: MonitorStatus }>('/api/alerts'),
  createAlert: (payload: { productId: string; targetPrice: number }) =>
    apiFetch<{ alert: PriceAlert }>('/api/alerts', { method: 'POST', body: JSON.stringify(payload) }),
  updateAlert: (id: string, payload: { targetPrice?: number; status?: 'active' | 'paused' }) =>
    apiFetch<{ alert: PriceAlert }>(`/api/alerts/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAlert: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/alerts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getWishlist: () => apiFetch<{ items: WishlistItem[] }>('/api/wishlist'),
  addToWishlist: (productId: string) =>
    apiFetch<{ item: WishlistItem }>('/api/wishlist', { method: 'POST', body: JSON.stringify({ productId }) }),
  removeFromWishlist: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/wishlist/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getDashboard: () =>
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

  getNotifications: () => apiFetch<{ notifications: NotificationItem[] }>('/api/user/notifications'),
  markNotificationRead: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/user/notifications/${encodeURIComponent(id)}/read`, { method: 'PUT' }),
  updateProfile: (payload: Partial<Pick<UserProfile, 'fullName' | 'emailNotifications' | 'inAppNotifications'>>) =>
    apiFetch<{ profile: UserProfile }>('/api/user/profile', { method: 'PUT', body: JSON.stringify(payload) }),
};
