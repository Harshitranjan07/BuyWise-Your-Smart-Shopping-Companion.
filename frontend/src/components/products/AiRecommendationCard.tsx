import { ExternalLink, Info, Sparkles } from 'lucide-react';
import { formatInr } from '@/lib/utils';
import type { AiRecommendationResult } from '@/types';
import { Badge, Card } from '../ui/primitives';

export function AiRecommendationCard({
  recommendation,
  loading,
}: {
  recommendation: AiRecommendationResult | null;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <Card className="p-4 animate-pulse">
        <div className="h-4 w-32 rounded bg-surface-elevated" />
        <div className="mt-2 h-8 rounded bg-surface-elevated" />
      </Card>
    );
  }

  if (!recommendation) return null;

  const deal = recommendation.bestOverallDeal;

  return (
    <Card className="border-brand-violet/25 bg-surface-elevated/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-surface-border">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-brand-violet" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-violet">
            BuyWise AI Pick
          </span>
        </div>
        <Badge tone={deal?.source === 'live' ? 'success' : 'violet'}>
          {deal?.source === 'live' ? 'VERIFIED' : 'DEMO'}
        </Badge>
      </div>

      {deal ? (
        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-sm font-semibold text-ink-primary">{deal.retailer}</span>
              <span className="text-xl font-bold text-ink-primary tabular-nums">
                {formatInr(deal.price)}
              </span>
              {deal.savingsVsNext > 0 && (
                <span className="text-xs font-medium text-brand-success">
                  Save {formatInr(deal.savingsVsNext)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-ink-muted leading-relaxed">
              {recommendation.explanation}
            </p>
          </div>

          {deal.productUrl && (
            <a
              href={deal.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-brand-primary px-3 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors shrink-0"
            >
              <span>Shop on {deal.retailer.split(' ')[0]}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      ) : (
        <p className="mt-2.5 text-xs text-ink-muted">{recommendation.explanation}</p>
      )}

      {recommendation.considerations.length > 0 && (
        <ul className="mt-3 pt-2.5 border-t border-surface-border space-y-1 text-[11px] text-ink-muted">
          {recommendation.considerations.slice(0, 2).map((item, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <Info className="h-3 w-3 text-brand-violet shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
