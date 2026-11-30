import { ExternalLink } from 'lucide-react';
import { formatAvailability, formatInr, formatRelativeTime, resolveAssetUrl } from '@/lib/utils';
import type { CanonicalProduct, NormalizedListing } from '@/types';
import { Badge, Card } from '../ui/primitives';

export function ComparisonTable({
  product,
  rows,
  title = 'Store Comparison',
}: {
  product?: CanonicalProduct;
  rows?: NormalizedListing[];
  title?: string;
}) {
  const listings = rows ?? product?.listings ?? [];
  const inStockPrices = listings
    .filter((l) => l.availability !== 'out_of_stock' && l.price !== null)
    .map((l) => l.price as number);
  const allPrices = listings.filter((l) => l.price !== null).map((l) => l.price as number);
  const lowestPrice =
    inStockPrices.length > 0
      ? Math.min(...inStockPrices)
      : allPrices.length > 0
        ? Math.min(...allPrices)
        : null;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-ink-primary">{title}</h2>
          {product && (
            <p className="text-xs text-ink-muted">
              Variant: <span className="text-ink-primary">{product.variant}</span>
            </p>
          )}
        </div>
        {product && product.priceSpread > 0 && (
          <Badge tone="success">
            Save {formatInr(product.priceSpread)} ({product.maxSavingsPercent}%)
          </Badge>
        )}
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Retailer comparison table"
        className="bw-table-wrapper"
      >
        <table className="bw-comparison-table min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-surface-border text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <th className="px-4 py-2.5">Retailer</th>
              <th className="px-4 py-2.5">Product</th>
              <th className="px-4 py-2.5">Price</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Source</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {listings.map((listing) => {
              const isLowest =
                lowestPrice !== null &&
                listing.price === lowestPrice &&
                listing.availability !== 'out_of_stock';
              const avail = formatAvailability(listing.availability);
              const priceDiff =
                lowestPrice !== null && listing.price !== null && listing.price > lowestPrice
                  ? listing.price - lowestPrice
                  : 0;

              return (
                <tr
                  key={listing.productId}
                  className={isLowest ? 'bg-brand-success/[0.04]' : 'hover:bg-surface-elevated/40'}
                >
                  <th scope="row" className="px-4 py-3 font-medium text-ink-primary whitespace-nowrap text-xs">
                    <div className="flex items-center gap-2">
                      <span>{listing.retailer}</span>
                      {isLowest && <Badge tone="success">Lowest</Badge>}
                    </div>
                  </th>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5 min-w-[200px]">
                      {listing.imageUrl && (
                        <img
                          src={resolveAssetUrl(listing.imageUrl)}
                          alt={listing.productTitle}
                          className="h-9 w-9 rounded border border-surface-border bg-surface-elevated object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-ink-primary line-clamp-1">
                          {listing.productTitle}
                        </p>
                        <p className="text-[11px] text-ink-muted">{listing.variant}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {listing.price !== null ? (
                      <>
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-ink-primary tabular-nums">
                            {formatInr(listing.price)}
                          </span>
                          {listing.discountPercentage ? (
                            <span className="text-[11px] font-medium text-brand-success">
                              -{listing.discountPercentage}%
                            </span>
                          ) : null}
                        </div>
                        {priceDiff > 0 && (
                          <p className="text-[11px] text-ink-muted tabular-nums">
                            +{formatInr(priceDiff)}
                          </p>
                        )}
                      </>
                    ) : (
                      <span className="text-xs text-ink-muted">Check store</span>
                    )}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge
                      tone={
                        avail.tone === 'success'
                          ? 'success'
                          : avail.tone === 'warning'
                            ? 'warning'
                            : avail.tone === 'danger'
                              ? 'danger'
                              : 'neutral'
                      }
                    >
                      {avail.label}
                    </Badge>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      <Badge
                        tone={listing.source === 'live' ? 'success' : listing.source === 'live_lookup' ? 'primary' : 'demo'}
                        className="w-fit"
                      >
                        {listing.source === 'live' ? 'VERIFIED' : listing.source === 'live_lookup' ? 'OPEN' : 'DEMO'}
                      </Badge>
                      <span className="text-[10px] text-ink-muted">
                        {listing.lastVerified ? formatRelativeTime(listing.lastVerified) : 'Store link'}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {listing.productUrl ? (
                      <a
                        href={listing.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-brand-primary px-3 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors"
                      >
                        <span>Shop</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-ink-muted">Unavailable</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
