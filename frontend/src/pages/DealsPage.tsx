import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import type { CanonicalProduct } from '@/types';
import { ProductCard } from '@/components/products/ProductCard';

export function DealsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [deals, setDeals] = useState<CanonicalProduct[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .searchProducts({ sort: 'discount_desc', limit: 24 })
      .then((res) => setDeals(res.items))
      .catch(() => setDeals([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    api
      .getWishlist()
      .then((r) => setWishlistIds(new Set(r.items.map((i) => i.productId))))
      .catch(() => {});
  }, [user]);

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
      pushToast(err instanceof Error ? err.message : 'Failed to update wishlist', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="border-b border-surface-border pb-3">
        <h1 className="text-lg font-semibold text-ink-primary">Explore Deals</h1>
        <p className="text-xs text-ink-muted">
          Ranked by price difference across all categories.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 rounded-lg bg-surface-elevated animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((p) => (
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
