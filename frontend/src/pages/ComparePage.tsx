import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRightLeft, ExternalLink, Plus, X } from 'lucide-react';
import { api } from '@/lib/api';
import { formatInr, resolveAssetUrl } from '@/lib/utils';
import type { CanonicalProduct } from '@/types';
import { Badge, Button, Card } from '@/components/ui/primitives';

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const idsParam = searchParams.get('ids') || '';
  const [catalog, setCatalog] = useState<CanonicalProduct[]>([]);
  const [compared, setCompared] = useState<CanonicalProduct[]>([]);
  const [selectedToAdd, setSelectedToAdd] = useState('');

  useEffect(() => {
    api
      .searchProducts({ limit: 30 })
      .then((res) => setCatalog(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const ids = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (ids.length > 0) {
      api
        .compareProducts(ids)
        .then((res) => setCompared(res.products))
        .catch(() => setCompared([]));
    } else if (catalog.length >= 2) {
      setCompared(catalog.slice(0, 2));
    }
  }, [idsParam, catalog]);

  const updateIds = (nextIds: string[]) => {
    if (nextIds.length === 0) setSearchParams({});
    else setSearchParams({ ids: nextIds.join(',') });
  };

  const handleAdd = () => {
    if (!selectedToAdd) return;
    const currentIds = compared.map((p) => p.id);
    if (!currentIds.includes(selectedToAdd) && currentIds.length < 4) {
      updateIds([...currentIds, selectedToAdd]);
    }
    setSelectedToAdd('');
  };

  const handleRemove = (id: string) => {
    const next = compared.filter((p) => p.id !== id).map((p) => p.id);
    updateIds(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-surface-border pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-primary flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-brand-primary" />
            Side-by-Side Comparison
          </h1>
          <p className="text-xs text-ink-muted">
            Compare exact variants, specs, and lowest store prices across up to 4 products.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select product to compare"
            value={selectedToAdd}
            onChange={(e) => setSelectedToAdd(e.target.value)}
            className="rounded-lg border border-surface-border bg-surface-card px-3 py-2 text-xs text-ink-primary max-w-xs"
          >
            <option value="">Add a product to compare...</option>
            {catalog.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.variant})
              </option>
            ))}
          </select>
          <Button size="sm" onClick={handleAdd} disabled={!selectedToAdd || compared.length >= 4}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>

      {compared.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-xs text-ink-muted">Select products above to compare side-by-side.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {compared.map((p) => {
            const best = p.listings[0];

            return (
              <Card key={p.id} className="p-4 flex flex-col justify-between relative">
                <button
                  type="button"
                  aria-label={`Remove ${p.title} from comparison`}
                  onClick={() => handleRemove(p.id)}
                  className="absolute right-3 top-3 z-10 rounded-md bg-surface-card/90 p-1 text-ink-muted hover:bg-surface-elevated hover:text-ink-primary"
                >
                  <X className="h-4 w-4" />
                </button>

                <div>
                  <div className="aspect-[4/3] rounded-lg border border-surface-border bg-surface-elevated overflow-hidden mb-3">
                    {p.imageUrl && (
                      <img
                        src={resolveAssetUrl(p.imageUrl)}
                        alt={p.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    <Badge tone={p.hasLiveListings ? 'success' : 'demo'}>
                      {p.hasLiveListings ? 'VERIFIED' : 'DEMO PRICE'}
                    </Badge>
                    <Badge>{p.variant}</Badge>
                  </div>
                  <Link
                    to={`/product/${encodeURIComponent(p.id)}`}
                    className="text-sm font-semibold text-ink-primary hover:text-brand-primary line-clamp-2"
                  >
                    {p.title}
                  </Link>

                  <div className="mt-4 space-y-2 border-t border-surface-border pt-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Best Price</span>
                      <span className="font-bold text-ink-primary tabular-nums">{formatInr(p.lowestPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Best Retailer</span>
                      <span className="font-medium text-ink-primary">{p.bestRetailer || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Price Spread</span>
                      <span className="font-medium text-brand-success tabular-nums">
                        {p.priceSpread > 0 ? formatInr(p.priceSpread) : '—'}
                      </span>
                    </div>
                    {Object.entries(p.specs).map(
                      ([k, v]) =>
                        v && (
                          <div key={k} className="flex justify-between gap-2">
                            <span className="capitalize text-ink-muted">{k}</span>
                            <span className="font-medium text-ink-primary text-right">{v}</span>
                          </div>
                        )
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-surface-border flex gap-2">
                  <Link to={`/product/${encodeURIComponent(p.id)}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      Details
                    </Button>
                  </Link>
                  {best?.productUrl && (
                    <a
                      href={best.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-brand-primary px-3 text-xs font-semibold text-white hover:bg-[#2F3CC9]"
                    >
                      Shop <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
