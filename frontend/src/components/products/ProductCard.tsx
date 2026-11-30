import { Link } from 'react-router-dom';
import { ExternalLink, Heart, ArrowRightLeft } from 'lucide-react';
import { formatAvailability, formatInr, resolveAssetUrl } from '@/lib/utils';
import type { CanonicalProduct } from '@/types';
import { Badge, Button, Card } from '../ui/primitives';
import { Card3DWrapper } from '../ui/Motion3D';

interface ProductCardProps {
  product: CanonicalProduct;
  index?: number;
  onSaveWishlist?: (productId: string) => void;
  isWishlisted?: boolean;
  onToggleCompare?: (productId: string) => void;
  isSelectedForCompare?: boolean;
}

export function ProductCard({
  product,
  index = 0,
  onSaveWishlist,
  isWishlisted = false,
  onToggleCompare,
  isSelectedForCompare = false,
}: ProductCardProps) {
  const best = product.listings[0];
  const availability = formatAvailability(best?.availability || 'unknown');

  return (
    <Card3DWrapper index={index} className="h-full">
      <Card className="group h-full flex flex-col overflow-hidden hover:border-brand-primary/40 transition-colors">
      <Link
        to={`/product/${encodeURIComponent(product.id)}`}
        className="relative block aspect-[4/3] bg-surface-elevated border-b border-surface-border overflow-hidden"
      >
        {product.imageUrl ? (
          <img
            src={resolveAssetUrl(product.imageUrl)}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-ink-muted">
            {product.brand} {product.model}
          </div>
        )}
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          {best?.discountPercentage ? (
            <Badge tone="success">-{best.discountPercentage}%</Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-ink-muted truncate">
              {product.brand} · {product.variant}
            </p>
            <Link
              to={`/product/${encodeURIComponent(product.id)}`}
              className="mt-0.5 line-clamp-2 text-sm font-medium text-ink-primary hover:text-brand-primary transition-colors leading-snug"
            >
              {product.title}
            </Link>
          </div>
          {onSaveWishlist && (
            <button
              type="button"
              onClick={() => onSaveWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className="rounded p-1 text-ink-muted hover:text-ink-primary shrink-0"
            >
              <Heart className={isWishlisted ? 'h-3.5 w-3.5 fill-red-500 text-red-500' : 'h-3.5 w-3.5'} />
            </button>
          )}
        </div>

        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-base font-semibold text-ink-primary tabular-nums">
            {product.lowestPrice !== null ? formatInr(product.lowestPrice) : 'Check Store'}
          </span>
          {best?.originalPrice && product.lowestPrice !== null && best.originalPrice > product.lowestPrice && (
            <span className="text-xs text-ink-muted line-through tabular-nums">
              {formatInr(best.originalPrice)}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between text-[11px] text-ink-muted">
          <span className="truncate">{product.bestRetailer || 'Store'}</span>
          <span className={availability.tone === 'success' ? 'text-brand-success font-medium' : 'text-ink-muted'}>
            {availability.label}
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-surface-border flex items-center gap-1.5">
          <Link to={`/product/${encodeURIComponent(product.id)}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              Compare ({product.listings.length})
            </Button>
          </Link>

          {best?.productUrl && (
            <a
              href={best.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-brand-primary px-2.5 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors shrink-0"
            >
              <span>Shop</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(product.id)}
              title="Compare side-by-side"
              aria-label="Toggle multi-product compare"
              className={
                isSelectedForCompare
                  ? 'h-8 w-8 rounded-md bg-brand-primary/10 text-brand-primary flex items-center justify-center border border-brand-primary/30'
                  : 'h-8 w-8 rounded-md border border-surface-border text-ink-muted hover:text-ink-primary flex items-center justify-center'
              }
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      </Card>
    </Card3DWrapper>
  );
}
