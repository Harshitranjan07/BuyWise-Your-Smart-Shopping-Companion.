import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ExternalLink, Heart, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatInr, resolveAssetUrl } from '@/lib/utils';
import type { WishlistItem } from '@/types';
import { Badge, Button, Card } from '@/components/ui/primitives';

export function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { pushToast } = useToast();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .getWishlist()
      .then((res) => setItems(res.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  const handleRemove = async (id: string) => {
    try {
      await api.removeFromWishlist(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      pushToast('Removed from wishlist', 'info');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to remove', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-surface-border pb-4">
        <h1 className="text-2xl font-bold text-ink-primary flex items-center gap-2">
          <Heart className="h-5 w-5 text-red-500" />
          Saved Wishlist
        </h1>
        <p className="text-xs text-ink-muted">
          Track saved products, current lowest prices, and price changes since saving.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 rounded-lg bg-surface-elevated animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <p className="text-xs text-ink-muted">Your wishlist is empty.</p>
          <Link to="/search"><Button size="sm">Discover Products</Button></Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="p-4 flex flex-col justify-between gap-4">
              <div className="flex gap-3">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-md border border-surface-border bg-surface-elevated">
                  {item.productImage && (
                    <img
                      src={resolveAssetUrl(item.productImage)}
                      alt={item.productTitle}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    {item.productBrand} · {item.productVariant}
                  </p>
                  <Link
                    to={`/product/${encodeURIComponent(item.productId)}`}
                    className="text-sm font-semibold text-ink-primary hover:text-brand-primary line-clamp-2"
                  >
                    {item.productTitle}
                  </Link>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-sm font-bold text-ink-primary tabular-nums">
                      {formatInr(item.currentPrice ?? item.savedPrice)}
                    </span>
                    {item.priceDelta !== undefined && item.priceDelta !== 0 && (
                      <Badge tone={item.priceDelta < 0 ? 'success' : 'warning'}>
                        {item.priceDelta < 0
                          ? `Down ${formatInr(Math.abs(item.priceDelta))}`
                          : `Up ${formatInr(item.priceDelta)}`}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-surface-border">
                {item.bestUrl ? (
                  <a
                    href={item.bestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:underline"
                  >
                    Open on {item.bestRetailer || 'Store'} <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-[11px] text-ink-muted">No verified purchase link</span>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Remove from wishlist"
                  onClick={() => void handleRemove(item.id)}
                  className="text-red-500 hover:text-red-600 ml-auto"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
