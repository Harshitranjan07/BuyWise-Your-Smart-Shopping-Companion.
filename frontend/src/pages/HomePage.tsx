import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { CanonicalProduct, CategoryMeta } from '@/types';
import { ProductCard } from '@/components/products/ProductCard';
import { HeroSearch } from '@/components/search/HeroSearch';
import { Card3DWrapper, HeroReveal3D } from '@/components/ui/Motion3D';
import { Card } from '@/components/ui/primitives';

export function HomePage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [deals, setDeals] = useState<CanonicalProduct[]>([]);
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.getTrending().then((r) => setDeals(r.items.slice(0, 8))).catch(() => {});
    api.getCategories().then((r) => setCategories(r.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlistIds(new Set());
      return;
    }
    api
      .getWishlist()
      .then((r) => setWishlistIds(new Set(r.items.map((i) => i.productId))))
      .catch(() => {});
  }, [user]);

  const handleToggleWishlist = async (productId: string) => {
    if (!user) {
      pushToast('Sign in to save products to your wishlist.', 'info');
      return;
    }
    try {
      if (wishlistIds.has(productId)) {
        await api.removeFromWishlist(productId);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-14">
      {/* Calm, Uncluttered Search Hero */}
      <HeroReveal3D>
        <section className="mx-auto max-w-2xl text-center space-y-5 pt-4">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink-primary">
              Compare prices across Indian stores.
            </h1>
            <p className="text-sm text-ink-muted">
              Search any category or paste a product link to compare offers and shop directly.
            </p>
          </div>

          <div className="text-left">
            <HeroSearch />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-xs">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.slug}
                to={`/categories/${cat.slug}`}
                className="rounded-md border border-surface-border bg-surface-card px-2.5 py-1 text-ink-muted hover:border-brand-primary/50 hover:text-ink-primary transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      </HeroReveal3D>

      {/* Best Deals Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-surface-border pb-2.5">
          <h2 className="text-sm font-semibold text-ink-primary">Best deals across categories</h2>
          <Link
            to="/deals"
            className="text-xs font-medium text-brand-primary hover:underline inline-flex items-center gap-1"
          >
            Explore all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              onSaveWishlist={handleToggleWishlist}
              isWishlisted={wishlistIds.has(product.id)}
            />
          ))}
        </div>
      </section>

      {/* Clean Category Directory */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-surface-border pb-2.5">
          <h2 className="text-sm font-semibold text-ink-primary">Browse categories</h2>
          <Link
            to="/categories"
            className="text-xs font-medium text-brand-primary hover:underline inline-flex items-center gap-1"
          >
            All {categories.length} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat, idx) => (
            <Card3DWrapper key={cat.slug} index={idx}>
              <Link to={`/categories/${cat.slug}`} className="block h-full">
                <Card className="p-3.5 hover:border-brand-primary/50 transition-colors h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-ink-primary">{cat.name}</h3>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                  </div>
                  <p className="mt-1.5 text-[11px] text-ink-muted line-clamp-1">{cat.description}</p>
                </Card>
              </Link>
            </Card3DWrapper>
          ))}
        </div>
      </section>
    </div>
  );
}
