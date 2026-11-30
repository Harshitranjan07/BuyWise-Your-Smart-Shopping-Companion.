import net from 'node:net';
import type { RetailerSlug, UniversalStoreLink } from '../types/index.js';

export interface ParsedRetailerUrl {
  valid: boolean;
  retailerSlug?: RetailerSlug;
  retailerName?: string;
  productIdentifier?: string;
  searchHint?: string;
  normalizedUrl?: string;
  error?: string;
}

export interface LinkValidationResult {
  valid: boolean;
  url: string | null;
  reason: string | null;
}

interface DomainRule {
  retailerSlug: RetailerSlug;
  retailerName: string;
  hosts: string[];
  extractId: (url: URL) => { id?: string; hint?: string };
}

const DOMAIN_RULES: DomainRule[] = [
  {
    retailerSlug: 'amazon',
    retailerName: 'Amazon India',
    hosts: ['amazon.in', 'www.amazon.in', 'm.amazon.in'],
    extractId: (url) => {
      const dpMatch = url.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10,14})/i);
      const slugMatch = url.pathname.match(/^\/([^/]+)\/dp\/[A-Z0-9]{10,14}/i);
      return {
        id: dpMatch?.[1]?.toUpperCase(),
        hint: slugMatch?.[1]?.replace(/-/g, ' '),
      };
    },
  },
  {
    retailerSlug: 'flipkart',
    retailerName: 'Flipkart',
    hosts: ['flipkart.com', 'www.flipkart.com', 'dl.flipkart.com'],
    extractId: (url) => {
      const pid = url.searchParams.get('pid') || undefined;
      const itmMatch = url.pathname.match(/\/p\/(itm[a-z0-9]+)/i);
      const slugMatch = url.pathname.match(/^\/([^/]+)\/p\//i);
      return {
        id: pid || itmMatch?.[1],
        hint: slugMatch?.[1]?.replace(/-/g, ' '),
      };
    },
  },
  {
    retailerSlug: 'myntra',
    retailerName: 'Myntra',
    hosts: ['myntra.com', 'www.myntra.com'],
    extractId: (url) => {
      const buyMatch = url.pathname.match(/\/(\d{5,12})\/buy/i);
      const parts = url.pathname.split('/').filter(Boolean);
      const hintParts = parts.filter((p) => !/^\d+$/.test(p) && p.toLowerCase() !== 'buy');
      return {
        id: buyMatch?.[1],
        hint: hintParts.slice(-2).join(' ').replace(/-/g, ' '),
      };
    },
  },
  {
    retailerSlug: 'croma',
    retailerName: 'Croma',
    hosts: ['croma.com', 'www.croma.com'],
    extractId: (url) => {
      const pMatch = url.pathname.match(/\/p\/(\d{4,12})/i);
      const slugMatch = url.pathname.match(/^\/([^/]+)\/p\//i);
      return {
        id: pMatch?.[1],
        hint: slugMatch?.[1]?.replace(/-/g, ' '),
      };
    },
  },
  {
    retailerSlug: 'reliance-digital',
    retailerName: 'Reliance Digital',
    hosts: ['reliancedigital.in', 'www.reliancedigital.in'],
    extractId: (url) => {
      const pMatch =
        url.pathname.match(/\/p\/([a-z0-9]+)/i) || url.pathname.match(/\/(\d{6,12})(?:\/|$)/);
      const slugMatch = url.pathname.match(/^\/(?:product\/)?([^/]+)\/p\//i);
      return {
        id: pMatch?.[1],
        hint: slugMatch?.[1]?.replace(/-/g, ' '),
      };
    },
  },
  {
    retailerSlug: 'tatacliq',
    retailerName: 'Tata CLiQ',
    hosts: ['tatacliq.com', 'www.tatacliq.com', 'luxury.tatacliq.com'],
    extractId: (url) => {
      const pMatch = url.pathname.match(/\/p-(mp\d+)/i);
      const slugMatch = url.pathname.match(/^\/([^/]+)\/p-/i);
      return {
        id: pMatch?.[1]?.toLowerCase(),
        hint: slugMatch?.[1]?.replace(/-/g, ' '),
      };
    },
  },
];

export function buildStoreSearchUrl(retailerSlug: RetailerSlug, searchQuery: string): string {
  const q = searchQuery.trim();
  const encoded = encodeURIComponent(q);
  switch (retailerSlug) {
    case 'amazon':
      return `https://www.amazon.in/s?k=${encoded}`;
    case 'flipkart':
      return `https://www.flipkart.com/search?q=${encoded}`;
    case 'myntra': {
      const slug = q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'shop';
      return `https://www.myntra.com/${slug}?rawQuery=${encoded}`;
    }
    case 'croma':
      return `https://www.croma.com/searchB?q=${encoded}%3Arelevance`;
    case 'reliance-digital':
      return `https://www.reliancedigital.in/search?q=${encoded}:relevance`;
    case 'tatacliq':
      return `https://www.tatacliq.com/search/?searchCategory=all&text=${encoded}`;
  }
}

export function buildUniversalStoreLinks(query: string, categorySlug?: string): UniversalStoreLink[] {
  const isElectronics = [
    'smartphones',
    'laptops',
    'tablets',
    'headphones',
    'smartwatches',
    'cameras',
    'tvs',
    'home-appliances',
    'accessories',
  ].includes(categorySlug || '');

  const stores: Array<{ slug: RetailerSlug; name: string; domain: string }> = [
    { slug: 'amazon', name: 'Amazon India', domain: 'amazon.in' },
    { slug: 'flipkart', name: 'Flipkart', domain: 'flipkart.com' },
    { slug: 'tatacliq', name: 'Tata CLiQ', domain: 'tatacliq.com' },
    ...(!isElectronics || !categorySlug
      ? [{ slug: 'myntra' as const, name: 'Myntra', domain: 'myntra.com' }]
      : []),
    ...(isElectronics || !categorySlug
      ? [
          { slug: 'croma' as const, name: 'Croma', domain: 'croma.com' },
          { slug: 'reliance-digital' as const, name: 'Reliance Digital', domain: 'reliancedigital.in' },
        ]
      : []),
  ];

  return stores.map((s) => ({
    retailer: s.name,
    retailerSlug: s.slug,
    domain: s.domain,
    shopUrl: buildStoreSearchUrl(s.slug, query),
  }));
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '0.0.0.0' ||
    host === '::1'
  ) {
    return true;
  }

  const ipType = net.isIP(host);
  if (ipType === 4 || ipType === 6) {
    return true;
  }

  return false;
}

export function validateAndParseRetailerUrl(rawUrl: string): ParsedRetailerUrl {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please paste a product URL to analyze.' };
  }

  if (trimmed.length > 2048) {
    return { valid: false, error: 'URL exceeds maximum allowed length.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Invalid URL format. Include https:// and a supported Indian retailer link.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      error: 'Only HTTP/HTTPS product URLs from supported retailers are allowed.',
    };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, error: 'URLs containing embedded credentials are not allowed.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (isPrivateOrLocalHostname(hostname)) {
    return {
      valid: false,
      error: 'Localhost and private network destinations are blocked for security.',
    };
  }

  const rule = DOMAIN_RULES.find((r) => r.hosts.includes(hostname));
  if (!rule) {
    return {
      valid: false,
      error:
        'Unsupported retailer URL. Supported stores: Amazon India, Flipkart, Myntra, Croma, Reliance Digital, and Tata CLiQ.',
    };
  }

  const { id, hint } = rule.extractId(parsed);
  if (!id && !hint) {
    return {
      valid: false,
      retailerSlug: rule.retailerSlug,
      retailerName: rule.retailerName,
      error: `We recognized ${rule.retailerName}, but could not find a product identifier in that link. Please paste the full product page URL instead of a homepage or search link.`,
    };
  }

  return {
    valid: true,
    retailerSlug: rule.retailerSlug,
    retailerName: rule.retailerName,
    productIdentifier: id,
    searchHint: hint,
    normalizedUrl: `https://${hostname}${parsed.pathname}${parsed.search}`,
  };
}

export function validateRetailerProductLink(
  rawUrl: string | null | undefined,
  expectedRetailerSlug: RetailerSlug
): LinkValidationResult {
  if (!rawUrl || !rawUrl.trim()) {
    return {
      valid: false,
      url: null,
      reason: 'No verified direct purchase link provided by retailer API.',
    };
  }

  const parsedCheck = validateAndParseRetailerUrl(rawUrl);
  if (!parsedCheck.valid || parsedCheck.retailerSlug !== expectedRetailerSlug) {
    return {
      valid: false,
      url: null,
      reason: parsedCheck.error || 'URL does not match expected retailer domain or product path.',
    };
  }

  const urlObj = new URL(parsedCheck.normalizedUrl!);
  const cleanPath = urlObj.pathname.replace(/\/+$/, '');
  if (!cleanPath || cleanPath === '/home' || cleanPath === '/index.html') {
    return {
      valid: false,
      url: null,
      reason: 'Generic retailer homepage URLs cannot be used as product links.',
    };
  }

  if (/demo|placeholder|example/i.test(urlObj.pathname + urlObj.search)) {
    return {
      valid: false,
      url: null,
      reason: 'Placeholder or demo URLs are blocked from live purchase links.',
    };
  }

  return {
    valid: true,
    url: parsedCheck.normalizedUrl!,
    reason: null,
  };
}

export function isAllowedRetailerUrl(rawUrl: string): boolean {
  return validateAndParseRetailerUrl(rawUrl).valid;
}
