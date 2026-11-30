import type { CanonicalProduct, NormalizedListing, ProductSpecs } from '../types/index.js';

export function normalizeSpecValue(value?: string): string {
  if (!value) return '';
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

export function buildVariantKey(specs: ProductSpecs, fallbackVariant?: string): string {
  const parts: string[] = [];
  if (specs.ram) parts.push(`ram:${normalizeSpecValue(specs.ram)}`);
  if (specs.storage) parts.push(`storage:${normalizeSpecValue(specs.storage)}`);
  if (specs.size) parts.push(`size:${normalizeSpecValue(specs.size)}`);
  if (specs.color) parts.push(`color:${normalizeSpecValue(specs.color)}`);
  if (specs.connectivity) parts.push(`conn:${normalizeSpecValue(specs.connectivity)}`);

  if (parts.length === 0 && fallbackVariant) {
    parts.push(`var:${fallbackVariant.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
  }
  return parts.join('|') || 'standard';
}

export function buildCanonicalId(brand: string, model: string, variantKey: string): string {
  const slugify = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  return `${slugify(brand)}-${slugify(model)}-${slugify(variantKey)}`;
}

export function areSameProductVariant(a: NormalizedListing, b: NormalizedListing): boolean {
  if (a.brand.toLowerCase() !== b.brand.toLowerCase()) return false;
  if (a.model.toLowerCase() !== b.model.toLowerCase()) return false;

  const keyA = buildVariantKey(a.specs, a.variant);
  const keyB = buildVariantKey(b.specs, b.variant);
  return keyA === keyB;
}

export function groupListingsIntoCanonicalProducts(
  listings: NormalizedListing[],
  descriptionsByCanonicalId?: Map<string, string>
): CanonicalProduct[] {
  const map = new Map<string, NormalizedListing[]>();

  for (const listing of listings) {
    const variantKey = listing.variantKey || buildVariantKey(listing.specs, listing.variant);
    const canonicalId =
      listing.canonicalProductId || buildCanonicalId(listing.brand, listing.model, variantKey);

    const existing = map.get(canonicalId) || [];
    existing.push({ ...listing, canonicalProductId: canonicalId, variantKey });
    map.set(canonicalId, existing);
  }

  const products: CanonicalProduct[] = [];

  for (const [id, group] of map.entries()) {
    const sorted = [...group].sort((a, b) => {
      const aStock = a.availability === 'out_of_stock' ? 1 : 0;
      const bStock = b.availability === 'out_of_stock' ? 1 : 0;
      if (aStock !== bStock) return aStock - bStock;
      return (a.price ?? Infinity) - (b.price ?? Infinity);
    });

    const priced = sorted.filter((l) => l.price !== null);
    const inStock = priced.filter((l) => l.availability !== 'out_of_stock');
    const pricePool = inStock.length > 0 ? inStock : priced;

    const lowest = pricePool[0] ?? null;
    const highest =
      priced.length > 0
        ? priced.reduce((max, curr) => ((curr.price ?? 0) > (max.price ?? 0) ? curr : max), priced[0])
        : null;

    const lowestPrice = lowest?.price ?? null;
    const highestPrice = highest?.price ?? null;
    const priceSpread =
      lowestPrice !== null && highestPrice !== null ? Math.max(0, highestPrice - lowestPrice) : 0;
    const maxSavingsPercent =
      highestPrice && lowestPrice !== null && highestPrice > 0
        ? Math.round(((highestPrice - lowestPrice) / highestPrice) * 100)
        : 0;

    const primary = sorted[0];
    const latestUpdate =
      sorted
        .map((l) => l.lastVerified || l.lastUpdated)
        .filter((d): d is string => Boolean(d))
        .sort()
        .pop() ?? null;

    products.push({
      id,
      slug: id,
      title: primary.title,
      brand: primary.brand,
      model: primary.model,
      categorySlug: primary.categorySlug,
      variant: primary.variant,
      variantKey: primary.variantKey,
      specs: primary.specs,
      imageUrl: sorted.find((l) => l.imageUrl)?.imageUrl ?? null,
      description:
        descriptionsByCanonicalId?.get(id) ||
        `${primary.brand} ${primary.model} (${primary.variant}) across ${sorted.length} Indian retailer${sorted.length === 1 ? '' : 's'}.`,
      listings: sorted,
      lowestPrice,
      highestPrice,
      bestRetailer: lowest ? lowest.retailer : sorted[0]?.retailer ?? null,
      bestRetailerSlug: lowest ? lowest.retailerSlug : sorted[0]?.retailerSlug ?? null,
      priceSpread,
      maxSavingsPercent,
      hasLiveListings: sorted.some((l) => l.source === 'live'),
      hasDemoListings: sorted.some((l) => l.source === 'demo'),
      hasVerifiedPurchaseLink: sorted.some(
        (l) => l.verificationStatus === 'verified' && Boolean(l.productUrl)
      ),
      lastUpdated: latestUpdate,
    });
  }

  return products;
}
