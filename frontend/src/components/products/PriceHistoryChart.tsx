import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';
import { cn, formatInr } from '@/lib/utils';
import type { PriceHistoryResponse } from '@/types';
import { Card } from '../ui/primitives';

const RANGES = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '3M', days: 90 },
  { label: '6M', days: 180 },
  { label: '1Y', days: 365 },
];

export function PriceHistoryChart({
  productId,
  currentPrice,
}: {
  productId: string;
  currentPrice: number | null;
}) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<PriceHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getPriceHistory(productId, days)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId, days]);

  const chartData =
    data?.observations.map((obs) => ({
      date: new Date(obs.observedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      }),
      price: obs.price,
    })) || [];

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-sm font-semibold text-ink-primary">Price History</h2>
          <p className="text-xs text-ink-muted">
            Verified price observations recorded over time.
          </p>
        </div>

        <div className="flex gap-1 rounded-md border border-surface-border bg-surface-elevated p-0.5">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              onClick={() => setDays(r.days)}
              className={cn(
                'rounded px-2 py-1 text-[11px] font-medium transition-colors',
                days === r.days
                  ? 'bg-surface-card text-ink-primary border border-surface-border'
                  : 'text-ink-muted hover:text-ink-primary'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        <div className="rounded-md border border-surface-border bg-surface-elevated/60 p-2.5">
          <p className="text-[11px] text-ink-muted">Current</p>
          <p className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums">
            {formatInr(data?.stats?.currentPrice ?? currentPrice)}
          </p>
        </div>
        <div className="rounded-md border border-surface-border bg-surface-elevated/60 p-2.5">
          <p className="text-[11px] text-ink-muted">Highest</p>
          <p className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums">
            {data?.stats ? formatInr(data.stats.highestPrice) : '—'}
          </p>
        </div>
        <div className="rounded-md border border-surface-border bg-surface-elevated/60 p-2.5">
          <p className="text-[11px] text-ink-muted">Lowest</p>
          <p className="mt-0.5 text-sm font-semibold text-brand-success tabular-nums">
            {data?.stats ? formatInr(data.stats.lowestPrice) : '—'}
          </p>
        </div>
        <div className="rounded-md border border-surface-border bg-surface-elevated/60 p-2.5">
          <p className="text-[11px] text-ink-muted">Average</p>
          <p className="mt-0.5 text-sm font-semibold text-ink-primary tabular-nums">
            {data?.stats ? formatInr(data.stats.averagePrice) : '—'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-48 rounded-md bg-surface-elevated animate-pulse" />
      ) : data && data.hasEnoughData ? (
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--bw-border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--bw-muted)' }} />
              <YAxis
                tickFormatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                tick={{ fontSize: 11, fill: 'var(--bw-muted)' }}
                width={72}
              />
              <Tooltip
                formatter={(val) => [formatInr(Number(val)), 'Observed Price']}
                contentStyle={{
                  backgroundColor: 'var(--bw-card)',
                  borderColor: 'var(--bw-border)',
                  borderRadius: '0.375rem',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#2563EB"
                strokeWidth={2}
                fill="#2563EB"
                fillOpacity={0.1}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-surface-border bg-surface-elevated/40 px-4 py-8 text-center">
          <p className="text-xs font-medium text-ink-primary">
            {data?.message ||
              'Price history is building. Check back as we collect verified price observations.'}
          </p>
        </div>
      )}
    </Card>
  );
}
