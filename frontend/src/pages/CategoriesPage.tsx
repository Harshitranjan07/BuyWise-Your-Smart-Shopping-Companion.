import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { CanonicalProduct, CategoryMeta } from '@/types';
import { ProductCard } from '@/components/products/ProductCard';
import { Button, Card } from '@/components/ui/primitives';

export function CategoriesPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [products, setProducts] = useState<CanonicalProduct[]>([]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [sort, setSort] = useState('relevance');
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.getCategories().then((r) => setCategories(r.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setSelectedBrand('');
  }, [slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .searchProducts({
        category: slug || undefined,
        brand: selectedBrand || undefined,
        sort,
        limit: 30,
      })
      .then((res) => {
        if (active) setProducts(res.items);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, selectedBrand, sort]);

  useEffect(() => {
    if (!user) return;
    api
      .getWishlist()
      .then((r) => setWishlistIds(new Set(r.items.map((i) => i.productId))))
      .catch(() => {});
  }, [user]);

  const activeCategory = categories.find((c) => c.slug === slug);

  const handleToggleWishlist = async (productId: string) => {
    if (!user) {
      pushToast('Sign in to save items to your wishlist.', 'info');
      return;
    }
    try {
      if (wishlistIds.has(productId)) {
        await api.removeFromWishlist(productId);
        setWishlistIds((prev) => {
          const n = new Set(prev);
          n.delete(productId);
          return n;
        });
      } else {
        await api.addToWishlist(productId);
        setWishlistIds((prev) => new Set(prev).add(productId));
        pushToast('Saved to wishlist', 'success');
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Wishlist error', 'error');
    }
  };

  if (!slug) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div className="border-b border-surface-border pb-3">
          <h1 className="text-lg font-semibold text-ink-primary">Categories</h1>
          <p className="text-xs text-ink-muted">
            Browse all {categories.length} shopping categories.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((cat) => (
            <Link key={cat.slug} to={`/categories/${cat.slug}`}>
              <Card className="p-4 hover:border-brand-primary/50 transition-colors h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink-primary">{cat.name}</h2>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{cat.description}</p>
                </div>
                <p className="mt-3 text-[11px] text-ink-muted">
                  {cat.popularBrands.join(' · ')}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-surface-border pb-3">
        <div>
          <Link to="/categories" className="text-xs text-brand-primary hover:underline">
            ← Categories
          </Link>
          <h1 className="mt-0.5 text-lg font-semibold text-ink-primary">
            {activeCategory?.name || slug}
          </h1>
          <p className="text-xs text-ink-muted">{activeCategory?.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeCategory?.popularBrands.map((b) => (
            <Button
              key={b}
              size="sm"
              variant={selectedBrand === b ? 'primary' : 'outline'}
              onClick={() => setSelectedBrand((prev) => (prev === b ? '' : b))}
            >
              {b}
            </Button>
          ))}
          <select
            aria-label="Sort category products"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-md border border-surface-border bg-surface-card px-2.5 py-1.5 text-xs text-ink-primary"
          >
            <option value="relevance">Relevance</option>
            <option value="price_asc">Lowest Price</option>
            <option value="discount_desc">Highest Discount</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 rounded-lg bg-surface-elevated animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-xs text-ink-muted">No products found in this category filter.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onSaveWishlist={handleToggleWishlist}
              isWishlisted={wishlistIds.has(p.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
