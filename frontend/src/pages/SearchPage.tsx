import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, ExternalLink, SlidersHorizontal, Store } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, formatInr } from '@/lib/utils';
import type {
  AiRecommendationResult,
  CanonicalProduct,
  CategoryMeta,
  RetailerInfo,
  UniversalStoreLink,
} from '@/types';
import { ComparisonTable } from '@/components/products/ComparisonTable';
import { ProductCard } from '@/components/products/ProductCard';
import { HeroSearch } from '@/components/search/HeroSearch';
import { Badge, Button, Card } from '@/components/ui/primitives';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';
  const brand = searchParams.get('brand') || '';
  const variant = searchParams.get('variant') || '';
  const retailer = searchParams.get('retailer') || '';
  const sort = searchParams.get('sort') || 'relevance';
  const inStockOnly = searchParams.get('inStockOnly') === 'true';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const page = Number(searchParams.get('page') || 1);

  const [items, setItems] = useState<CanonicalProduct[]>([]);
  const [relatedSuggestions, setRelatedSuggestions] = useState<CanonicalProduct[]>([]);
  const [openCatalogResults, setOpenCatalogResults] = useState<CanonicalProduct[]>([]);
  const [universalStoreLinks, setUniversalStoreLinks] = useState<UniversalStoreLink[]>([]);
  const [exactMatchFound, setExactMatchFound] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [brands, setBrands] = useState<string[]>([]);
  const [variants, setVariants] = useState<string[]>([]);
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [retailers, setRetailers] = useState<RetailerInfo[]>([]);
  const [selectedProductIndex, setSelectedProductIndex] = useState(0);
  const [recommendation, setRecommendation] = useState<AiRecommendationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedProductIndex(0);
    api
      .searchProducts({
        q,
        category,
        brand,
        variant,
        retailer,
        sort,
        inStockOnly: inStockOnly ? 'true' : undefined,
        maxPrice: maxPrice || undefined,
        minRating: minRating || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setExactMatchFound(res.exactMatchFound);
        setRelatedSuggestions(res.relatedSuggestions || []);
        setOpenCatalogResults(res.openCatalogResults || []);
        setUniversalStoreLinks(res.universalStoreLinks || []);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setBrands(res.facets.brands);
        setVariants(res.facets.variants || []);
        setCategories(res.facets.categories);
        setRetailers(res.facets.retailers);
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setRelatedSuggestions([]);
          setOpenCatalogResults([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, category, brand, variant, retailer, sort, inStockOnly, maxPrice, minRating, page]);

  const activeProduct = items[selectedProductIndex] || items[0] || null;

  useEffect(() => {
    if (!activeProduct) {
      setRecommendation(null);
      return;
    }
    let active = true;
    api
      .getRecommendation(activeProduct.id)
      .then((res) => {
        if (active) setRecommendation(res.recommendation);
      })
      .catch(() => {
        if (active) setRecommendation(null);
      });
    return () => {
      active = false;
    };
  }, [activeProduct?.id]);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'false') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const totalListingsCount = items.reduce((sum, item) => sum + item.listings.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      <HeroSearch initialQuery={q} showPopular={false} />

      <div className="border-b border-surface-border pb-3 space-y-1.5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-ink-muted">
          <Link to="/" className="hover:text-ink-primary">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/search" className="hover:text-ink-primary">Search</Link>
          {q && (
            <>
              <ChevronRight className="h-3 w-3" />
              <span className="text-ink-primary truncate max-w-[220px]">{q}</span>
            </>
          )}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-ink-primary">
              {q ? `Results for "${q}"` : 'All Products'}
            </h1>
            <p className="text-xs text-ink-muted">
              {total} matched product{total === 1 ? '' : 's'} ({totalListingsCount} store listing
              {totalListingsCount === 1 ? '' : 's'})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen((v) => !v)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </Button>

            <select
              id="sort-select"
              aria-label="Sort results"
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="rounded-md border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs text-ink-primary"
            >
              <option value="relevance">Relevance</option>
              <option value="price_asc">Lowest price</option>
              <option value="discount_desc">Highest discount</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className={cn('lg:col-span-3 space-y-4', mobileFiltersOpen ? 'block' : 'hidden lg:block')}>
          <Card className="p-4 space-y-3.5">
            <div className="flex items-center justify-between border-b border-surface-border pb-2">
              <span className="text-xs font-semibold text-ink-primary">Filters</span>
              <button
                type="button"
                onClick={() => setSearchParams(q ? { q } : {})}
                className="text-xs text-brand-primary hover:underline"
              >
                Reset
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="w-full rounded-md border border-surface-border bg-surface-bg px-2.5 py-1.5 text-xs text-ink-primary"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Retailer</label>
              <select
                value={retailer}
                onChange={(e) => updateFilter('retailer', e.target.value)}
                className="w-full rounded-md border border-surface-border bg-surface-bg px-2.5 py-1.5 text-xs text-ink-primary"
              >
                <option value="">All Retailers</option>
                {retailers.map((r) => (
                  <option key={r.slug} value={r.slug}>{r.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Brand</label>
              <select
                value={brand}
                onChange={(e) => updateFilter('brand', e.target.value)}
                className="w-full rounded-md border border-surface-border bg-surface-bg px-2.5 py-1.5 text-xs text-ink-primary"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Variant</label>
              <select
                value={variant}
                onChange={(e) => updateFilter('variant', e.target.value)}
                className="w-full rounded-md border border-surface-border bg-surface-bg px-2.5 py-1.5 text-xs text-ink-primary"
              >
                <option value="">All Variants</option>
                {variants.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Max Price</label>
              <select
                value={maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="w-full rounded-md border border-surface-border bg-surface-bg px-2.5 py-1.5 text-xs text-ink-primary"
              >
                <option value="">Any Price</option>
                <option value="1500">Under ₹1,500</option>
                <option value="5000">Under ₹5,000</option>
                <option value="25000">Under ₹25,000</option>
                <option value="50000">Under ₹50,000</option>
                <option value="100000">Under ₹1,00,000</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1">Rating</label>
              <select
                value={minRating}
                onChange={(e) => updateFilter('minRating', e.target.value)}
                className="w-full rounded-md border border-surface-border bg-surface-bg px-2.5 py-1.5 text-xs text-ink-primary"
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5★ &amp; above</option>
                <option value="4.0">4.0★ &amp; above</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs text-ink-primary cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateFilter('inStockOnly', e.target.checked ? 'true' : '')}
              />
              In stock only
            </label>
          </Card>
        </aside>

        <div className="lg:col-span-9 space-y-5">
          {loading ? (
            <div className="space-y-4">
              <div className="h-24 rounded-lg bg-surface-elevated animate-pulse" />
              <div className="h-56 rounded-lg bg-surface-elevated animate-pulse" />
            </div>
          ) : !exactMatchFound || items.length === 0 ? (
            <div className="space-y-5">
              {openCatalogResults.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink-primary">
                      Open Catalog Matches for &ldquo;{q}&rdquo;
                    </h2>
                    <Badge tone="primary">STORE LINKS</Badge>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {openCatalogResults.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              )}

              {universalStoreLinks.length > 0 && (
                <Card className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Store className="h-4 w-4 text-brand-primary" />
                    <h2 className="text-sm font-semibold text-ink-primary">
                      Shop &ldquo;{q}&rdquo; directly on stores
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {universalStoreLinks.map((store) => (
                      <a
                        key={store.retailerSlug}
                        href={store.shopUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-surface-border bg-surface-elevated px-3 text-xs font-medium text-ink-primary hover:border-brand-primary hover:text-brand-primary transition-colors"
                      >
                        <span>{store.retailer}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </Card>
              )}

              {relatedSuggestions.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Related Products
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {relatedSuggestions.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              )}

              {openCatalogResults.length === 0 && relatedSuggestions.length === 0 && universalStoreLinks.length === 0 && (
                <Card className="p-8 text-center space-y-2">
                  <h2 className="text-sm font-semibold text-ink-primary">
                    No exact matching products found.
                  </h2>
                  <Button variant="outline" size="sm" onClick={() => setSearchParams({})}>
                    Browse All Products
                  </Button>
                </Card>
              )}
            </div>
          ) : (
            <>
              {items.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedProductIndex(idx)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                        idx === selectedProductIndex
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-surface-border bg-surface-card text-ink-muted hover:text-ink-primary'
                      )}
                    >
                      {item.brand} {item.model} ({item.variant})
                    </button>
                  ))}
                </div>
              )}

              {activeProduct && recommendation?.bestOverallDeal && (
                <Card className="border-brand-violet/25 bg-surface-elevated/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-surface-border">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-violet">
                      BuyWise AI Pick
                    </span>
                    <Link
                      to={`/product/${encodeURIComponent(activeProduct.id)}`}
                      className="text-xs font-medium text-brand-primary hover:underline"
                    >
                      View details →
                    </Link>
                  </div>

                  <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <span className="text-sm font-semibold text-ink-primary">
                          {recommendation.bestOverallDeal.retailer}
                        </span>
                        <span className="text-xl font-bold text-ink-primary tabular-nums">
                          {formatInr(recommendation.bestOverallDeal.price)}
                        </span>
                        {recommendation.bestOverallDeal.savingsVsNext > 0 && (
                          <span className="text-xs font-medium text-brand-success">
                            Save {formatInr(recommendation.bestOverallDeal.savingsVsNext)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">{recommendation.explanation}</p>
                    </div>

                    {recommendation.bestOverallDeal.productUrl && (
                      <a
                        href={recommendation.bestOverallDeal.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-brand-primary px-3 text-xs font-medium text-white hover:bg-[#1D4ED8] shrink-0"
                      >
                        <span>Shop</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </Card>
              )}

              {activeProduct && (
                <ComparisonTable
                  product={activeProduct}
                  title={`${activeProduct.title}`}
                />
              )}

              {items.length > 1 && (
                <div className="space-y-3 pt-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Matched Variants ({items.length})
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              )}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateFilter('page', String(page - 1))}
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-ink-muted px-2">
                    {page} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateFilter('page', String(page + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
