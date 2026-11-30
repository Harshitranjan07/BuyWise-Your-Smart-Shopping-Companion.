import type { CanonicalProduct } from '../types/index.js';

export interface ParsedSearchIntent {
  rawQuery: string;
  normalizedQuery: string;
  compactQuery: string;
  tokens: string[];
  brand: string | null;
  storage: string | null;
  ram: string | null;
  size: string | null;
  color: string | null;
  categoryHint: string | null;
  coreModelTokens: string[];
}

const KNOWN_BRANDS: Array<{ canonical: string; aliases: string[] }> = [
  { canonical: 'apple', aliases: ['apple', 'iphone', 'ipad', 'macbook', 'airpods', 'watch series'] },
  { canonical: 'samsung', aliases: ['samsung', 'galaxy'] },
  { canonical: 'nothing', aliases: ['nothing'] },
  { canonical: 'sony', aliases: ['sony', 'bravia', 'wh1000xm5', 'wh 1000xm5', 'alpha'] },
  { canonical: 'asus', aliases: ['asus', 'rog', 'zephyrus'] },
  { canonical: 'lg', aliases: ['lg', 'oled'] },
  { canonical: 'dyson', aliases: ['dyson'] },
  { canonical: "levi's", aliases: ['levis', "levi's", 'levi'] },
  { canonical: 'nike', aliases: ['nike', 'pegasus'] },
  { canonical: 'anker', aliases: ['anker'] },
  { canonical: 'bombay dyeing', aliases: ['bombay dyeing'] },
  { canonical: 'wakefit', aliases: ['wakefit'] },
  { canonical: 'philips', aliases: ['philips'] },
  { canonical: 'prestige', aliases: ['prestige'] },
  { canonical: 'milton', aliases: ['milton'] },
  { canonical: 'davidoff', aliases: ['davidoff'] },
  { canonical: 'minimalist', aliases: ['minimalist'] },
  { canonical: 'optimum nutrition', aliases: ['optimum nutrition', 'on whey'] },
  { canonical: 'mokobara', aliases: ['mokobara'] },
  { canonical: 'ray-ban', aliases: ['ray ban', 'rayban', 'wayfarer'] },
];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'for', 'with', 'and', 'in', 'on', 'price', 'india',
  'best', 'buy', 'online', '5g', 'ram', 'ssd', 'wifi', 'wi-fi', 'inch',
]);

const COLORS = [
  'icy blue', 'dark grey', 'space grey', 'jet black', 'eclipse gray',
  'middle black', 'black/white', 'black', 'white', 'midnight',
  'starlight', 'indigo', 'green', 'gray', 'grey', 'silver', 'ivory', 'beige', 'navy', 'tan',
];

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/\bbed\s+sheets?\b/g, 'bedsheet')
    .replace(/\bt\s*-\s*shirts?\b/g, 'tshirt')
    .replace(/\bt\s+shirts?\b/g, 'tshirt')
    .replace(/[()[\]{},._/\\|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenMatches(haystack: string, compactHaystack: string, token: string): boolean {
  if (haystack.includes(token) || compactHaystack.includes(token)) return true;
  // Simple plural normalization (e.g. bedsheets -> bedsheet, pillows -> pillow, curtains -> curtain)
  if (token.length > 3 && token.endsWith('s')) {
    const singular = token.slice(0, -1);
    if (haystack.includes(singular) || compactHaystack.includes(singular)) return true;
  }
  return false;
}

export function parseSearchIntent(rawQuery: string): ParsedSearchIntent {
  const normalizedQuery = normalizeText(rawQuery);
  const compactQuery = normalizedQuery.replace(/\s+/g, '');

  let storage: string | null = null;
  const storageMatch = normalizedQuery.match(/\b(64|128|256|512)\s*gb\b(?!\s*ram)|\b(1|2)\s*tb\b/);
  if (storageMatch) {
    storage = storageMatch[0].replace(/\s+/g, '').toLowerCase();
  }

  let ram: string | null = null;
  const ramMatch = normalizedQuery.match(/\b(4|6|8|12|16|24|32)\s*gb\s*ram\b/);
  if (ramMatch) {
    ram = `${ramMatch[1]}gb`;
  }

  let size: string | null = null;
  const sizeMatch = normalizedQuery.match(/\b(\d{2}\s*mm|\d{2}\s*inch|uk\s*\d{1,2}|size\s*\d{2}|\d+\s*kg|\d+\s*ml|\d+\s*l)\b/);
  if (sizeMatch) {
    size = sizeMatch[0].replace(/\s+/g, '').toLowerCase();
  }

  let color: string | null = null;
  for (const c of COLORS) {
    const normColor = normalizeText(c);
    if (normalizedQuery.includes(normColor)) {
      color = normColor;
      break;
    }
  }

  let brand: string | null = null;
  for (const entry of KNOWN_BRANDS) {
    if (entry.aliases.some((alias) => normalizedQuery.includes(normalizeText(alias)))) {
      brand = entry.canonical;
      break;
    }
  }

  let categoryHint: string | null = null;
  if (/\b(phone|smartphone|mobile)\b/.test(normalizedQuery)) categoryHint = 'smartphones';
  else if (/\b(laptop|macbook|ultrabook)\b/.test(normalizedQuery)) categoryHint = 'laptops';
  else if (/\b(tablet|ipad)\b/.test(normalizedQuery)) categoryHint = 'tablets';
  else if (/\b(headphone|headphones|earbuds|airpods|anc)\b/.test(normalizedQuery)) categoryHint = 'headphones';
  else if (/\b(watch|smartwatch)\b/.test(normalizedQuery)) categoryHint = 'smartwatches';
  else if (/\b(camera|mirrorless)\b/.test(normalizedQuery)) categoryHint = 'cameras';
  else if (/\b(tv|oled|television)\b/.test(normalizedQuery)) categoryHint = 'tvs';
  else if (/\b(vacuum|washing|appliance)\b/.test(normalizedQuery)) categoryHint = 'home-appliances';
  else if (/\b(bedsheet|pillow|curtain|lamp|bedding)\b/.test(normalizedQuery)) categoryHint = 'home-living';
  else if (/\b(coffee|cookware|pan|mixer|grinder|bottle|flask|kitchen)\b/.test(normalizedQuery)) categoryHint = 'kitchen';
  else if (/\b(chair|desk|sofa|table|furniture)\b/.test(normalizedQuery)) categoryHint = 'furniture';
  else if (/\b(jeans|tshirt|shirt|jacket|sunglasses|fashion)\b/.test(normalizedQuery)) categoryHint = 'fashion';
  else if (/\b(shoe|shoes|sneakers|running)\b/.test(normalizedQuery)) categoryHint = 'footwear';
  else if (/\b(perfume|serum|skincare|cream|mascara|lipstick|beauty)\b/.test(normalizedQuery)) categoryHint = 'beauty';
  else if (/\b(protein|whey|yoga|fitness|gym)\b/.test(normalizedQuery)) categoryHint = 'fitness';
  else if (/\b(book|novel|atomic habits)\b/.test(normalizedQuery)) categoryHint = 'books';
  else if (/\b(backpack|bag|power bank|charger|accessory)\b/.test(normalizedQuery)) categoryHint = 'accessories';

  const tokens = normalizedQuery
    .split(' ')
    .filter((t) => t.length > 0 && !STOP_WORDS.has(t));

  const coreModelTokens = tokens.filter((t) => {
    if (storage && t === storage) return false;
    if (ram && t === ram) return false;
    return true;
  });

  return {
    rawQuery,
    normalizedQuery,
    compactQuery,
    tokens,
    brand,
    storage,
    ram,
    size,
    color,
    categoryHint,
    coreModelTokens,
  };
}

export function scoreCanonicalProduct(
  product: CanonicalProduct,
  intent: ParsedSearchIntent
): { score: number; isExactOrRelevant: boolean } {
  if (!intent.normalizedQuery) {
    return { score: product.listings.length * 10, isExactOrRelevant: true };
  }

  const normBrand = normalizeText(product.brand);
  const normModel = normalizeText(product.model);
  const normTitle = normalizeText(product.title);
  const normVariant = normalizeText(product.variant);
  const normCategory = normalizeText(product.categorySlug);
  const combined = `${normBrand} ${normModel} ${normTitle} ${normVariant} ${normCategory}`;
  const compactCombined = combined.replace(/\s+/g, '');

  if (intent.storage && product.specs.storage) {
    const prodStorage = normalizeText(product.specs.storage).replace(/\s+/g, '');
    if (prodStorage !== intent.storage) {
      return { score: -1000, isExactOrRelevant: false };
    }
  } else if (intent.storage && !product.specs.storage) {
    return { score: -500, isExactOrRelevant: false };
  }

  if (intent.ram && product.specs.ram) {
    const prodRam = normalizeText(product.specs.ram).replace(/\s+/g, '');
    if (prodRam !== intent.ram) {
      return { score: -1000, isExactOrRelevant: false };
    }
  }

  if (intent.size && product.specs.size) {
    const prodSize = normalizeText(product.specs.size).replace(/\s+/g, '');
    if (!prodSize.includes(intent.size)) {
      return { score: -1000, isExactOrRelevant: false };
    }
  }

  if (intent.color && product.specs.color) {
    const prodColor = normalizeText(product.specs.color);
    if (!prodColor.includes(intent.color)) {
      return { score: -1000, isExactOrRelevant: false };
    }
  }

  const tokenHits = intent.coreModelTokens.filter((token) =>
    tokenMatches(combined, compactCombined, token)
  );

  if (intent.coreModelTokens.length > 0 && tokenHits.length < intent.coreModelTokens.length) {
    return {
      score: tokenHits.length * 10,
      isExactOrRelevant: false,
    };
  }

  let score = 0;

  if (normModel === intent.normalizedQuery || `${normBrand} ${normModel}` === intent.normalizedQuery) {
    score += 120;
  } else if (
    compactCombined.includes(intent.compactQuery) ||
    normTitle.includes(intent.normalizedQuery)
  ) {
    score += 95;
  } else {
    score += 60;
  }

  if (intent.brand && normalizeText(intent.brand) === normBrand) {
    score += 30;
  }

  if (intent.storage && product.specs.storage) score += 25;
  if (intent.ram && product.specs.ram) score += 20;
  if (intent.color && product.specs.color) score += 15;
  if (intent.size && product.specs.size) score += 15;

  score += Math.min(10, product.listings.length * 2);

  return { score, isExactOrRelevant: true };
}

export function findRelatedProducts(
  allProducts: CanonicalProduct[],
  intent: ParsedSearchIntent
): CanonicalProduct[] {
  if (!intent.normalizedQuery) return [];

  const scored = allProducts
    .map((p) => {
      const hay = normalizeText(`${p.brand} ${p.model} ${p.title} ${p.categorySlug}`);
      const compact = hay.replace(/\s+/g, '');
      const hits = intent.tokens.filter((t) => tokenMatches(hay, compact, t)).length;
      const brandBonus = intent.brand && normalizeText(p.brand) === normalizeText(intent.brand) ? 2 : 0;
      const catBonus = intent.categoryHint && p.categorySlug === intent.categoryHint ? 1.5 : 0;
      return { product: p, relScore: hits + brandBonus + catBonus };
    })
    .filter((entry) => entry.relScore >= 1)
    .sort((a, b) => b.relScore - a.relScore)
    .slice(0, 4)
    .map((entry) => entry.product);

  return scored;
}
