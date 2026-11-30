import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { BellPlus, ChevronRight, Heart, Link2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatInr, resolveAssetUrl } from '@/lib/utils';
import type { AiRecommendationResult, CanonicalProduct } from '@/types';
import { AiRecommendationCard } from '@/components/products/AiRecommendationCard';
import { ComparisonTable } from '@/components/products/ComparisonTable';
import { PriceHistoryChart } from '@/components/products/PriceHistoryChart';
import { ProductCard } from '@/components/products/ProductCard';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [product, setProduct] = useState<CanonicalProduct | null>(null);
  const [similar, setSimilar] = useState<CanonicalProduct[]>([]);
  const [recommendation, setRecommendation] = useState<AiRecommendationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);

  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [targetPrice, setTargetPrice] = useState('');
  const [creatingAlert, setCreatingAlert] = useState(false);

  const resolvedState = location.state as {
    resolvedFromUrl?: string;
    sourceRetailer?: string;
    urlNotice?: string | null;
  } | null;

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setAiLoading(true);

    api
      .getProduct(id)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        if (res.product.lowestPrice) {
          setTargetPrice(String(Math.round(res.product.lowestPrice * 0.92)));
        }
        api
          .searchProducts({ category: res.product.categorySlug, limit: 4 })
          .then((simRes) => {
            if (active) {
              setSimilar(simRes.items.filter((item) => item.id !== res.product.id).slice(0, 3));
            }
          })
          .catch(() => {});
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    api
      .getRecommendation(id)
      .then((res) => {
        if (active) setRecommendation(res.recommendation);
      })
      .catch(() => {
        if (active) setRecommendation(null);
      })
      .finally(() => {
        if (active) setAiLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    api
      .getWishlist()
      .then((r) => setWishlisted(r.items.some((item) => item.productId === id)))
      .catch(() => {});
  }, [user, id]);

  const handleToggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!product) return;
    try {
      if (wishlisted) {
        await api.removeFromWishlist(product.id);
        setWishlisted(false);
        pushToast('Removed from wishlist', 'info');
      } else {
        await api.addToWishlist(product.id);
        setWishlisted(true);
        pushToast('Saved to wishlist', 'success');
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Wishlist error', 'error');
    }
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!product) return;
    const numeric = Number(targetPrice);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      pushToast('Enter a valid target price in INR', 'error');
      return;
    }

    setCreatingAlert(true);
    try {
      const res = await api.createAlert({ productId: product.id, targetPrice: numeric });
      setAlertModalOpen(false);
      pushToast(
        res.alert.status === 'triggered'
          ? 'Target price already met! Notification created.'
          : 'Price alert created.',
        'success'
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create alert', 'error');
    } finally {
      setCreatingAlert(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        <div className="h-60 rounded-lg bg-surface-elevated animate-pulse" />
        <div className="h-44 rounded-lg bg-surface-elevated animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-3">
        <h1 className="text-lg font-semibold text-ink-primary">Product not found</h1>
        <p className="text-xs text-ink-muted">
          The requested product is not available in connected retailer sources.
        </p>
        <Link to="/search" className="inline-block pt-2">
          <Button size="sm">Back to Search</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-ink-muted">
        <Link to="/" className="hover:text-ink-primary">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to={`/categories/${product.categorySlug}`} className="capitalize hover:text-ink-primary">
          {product.categorySlug.replace('-', ' ')}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink-primary truncate">{product.title}</span>
      </nav>

      {resolvedState?.resolvedFromUrl && (
        <div className="flex items-start gap-2 rounded-md border border-surface-border bg-surface-elevated px-3.5 py-2.5 text-xs text-ink-primary">
          <Link2 className="h-3.5 w-3.5 text-brand-primary shrink-0 mt-0.5" />
          <div>
            <span>
              Resolved from <strong>{resolvedState.sourceRetailer}</strong> link ({product.variant}).
            </span>
            {resolvedState.urlNotice && (
              <p className="mt-0.5 text-ink-muted">{resolvedState.urlNotice}</p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Card className="overflow-hidden bg-surface-elevated">
            <div className="aspect-[4/3] w-full flex items-center justify-center">
              {product.imageUrl ? (
                <img
                  src={resolveAssetUrl(product.imageUrl)}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="p-6 text-center text-xs text-ink-muted">{product.title}</div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              <Badge tone="primary">{product.brand}</Badge>
              <Badge tone="neutral">{product.variant}</Badge>
              <Badge tone={product.hasLiveListings ? 'success' : 'demo'}>
                {product.hasLiveListings ? 'VERIFIED' : 'DEMO'}
              </Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink-primary">
              {product.title}
            </h1>
            <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">{product.description}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-surface-border py-3.5">
            <div>
              <p className="text-[11px] text-ink-muted">Best available price</p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-ink-primary tabular-nums">
                  {product.lowestPrice !== null ? formatInr(product.lowestPrice) : 'Check Store'}
                </span>
                {product.bestRetailer && (
                  <span className="text-xs text-ink-muted">on {product.bestRetailer}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleToggleWishlist}>
                <Heart className={wishlisted ? 'h-3.5 w-3.5 fill-red-500 text-red-500' : 'h-3.5 w-3.5'} />
                {wishlisted ? 'Saved' : 'Wishlist'}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  if (!user) {
                    pushToast('Sign in to create a price alert.', 'info');
                    navigate('/login');
                    return;
                  }
                  setAlertModalOpen(true);
                }}
              >
                <BellPlus className="h-3.5 w-3.5" />
                Track Price
              </Button>
            </div>
          </div>

          <AiRecommendationCard recommendation={recommendation} loading={aiLoading} />
        </div>
      </div>

      <ComparisonTable product={product} />

      <Card className="overflow-hidden">
        <div className="border-b border-surface-border px-4 py-3">
          <h2 className="text-sm font-semibold text-ink-primary">Specifications</h2>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-surface-border text-xs">
          {Object.entries(product.specs).map(
            ([k, v]) =>
              v && (
                <div key={k} className="flex justify-between px-4 py-2.5 border-b border-surface-border">
                  <dt className="capitalize text-ink-muted">{k}</dt>
                  <dd className="font-medium text-ink-primary">{v}</dd>
                </div>
              )
          )}
        </dl>
      </Card>

      <PriceHistoryChart productId={product.id} currentPrice={product.lowestPrice} />

      {similar.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-ink-primary">Similar products</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <ModalDialog
        open={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        title="Set Target Price Alert"
      >
        <form onSubmit={handleCreateAlert} className="space-y-4">
          <div className="rounded-md border border-surface-border bg-surface-elevated p-3 text-xs">
            <p className="font-medium text-ink-primary">{product.title}</p>
            <p className="text-ink-muted mt-0.5">
              Current lowest: <strong className="text-ink-primary">{formatInr(product.lowestPrice)}</strong>
            </p>
          </div>

          <div>
            <label htmlFor="target-price-input" className="block text-xs font-medium text-ink-primary mb-1.5">
              Target Price (₹ INR)
            </label>
            <Input
              id="target-price-input"
              type="number"
              min={1}
              required
              autoFocus
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setAlertModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={creatingAlert}>
              {creatingAlert ? 'Saving...' : 'Create Alert'}
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
