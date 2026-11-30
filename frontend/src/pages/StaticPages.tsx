import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Database, ShieldCheck, Sparkles } from 'lucide-react';
import { api, type HealthResponse } from '@/lib/api';
import { Badge, Button, Card } from '@/components/ui/primitives';

export function AboutPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    api.getHealth().then(setHealth).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <Badge tone="primary">About BuyWise</Badge>
        <h1 className="text-3xl font-extrabold text-ink-primary">
          Shop Smart. Compare More. Save Better.
        </h1>
        <p className="text-base text-ink-muted leading-relaxed">
          BuyWise is an AI-powered Indian shopping intelligence platform built for radical price
          transparency. We lock comparisons to exact product variants, verify data sources clearly,
          and never fabricate prices or historical price curves.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card className="p-5 space-y-2">
          <ShieldCheck className="h-6 w-6 text-brand-success" />
          <h2 className="text-base font-bold text-ink-primary">Variant-Locked Matching</h2>
          <p className="text-xs text-ink-muted leading-relaxed">
            128GB and 256GB models, RAM tiers, and colors are strictly separated so you never compare apples to oranges.
          </p>
        </Card>
        <Card className="p-5 space-y-2">
          <Sparkles className="h-6 w-6 text-brand-primary" />
          <h2 className="text-base font-bold text-ink-primary">Grounded AI Analysis</h2>
          <p className="text-xs text-ink-muted leading-relaxed">
            BuyWise AI explains the best deal using only retrieved retailer offers, stock status, and observed price history.
          </p>
        </Card>
        <Card className="p-5 space-y-2">
          <Database className="h-6 w-6 text-brand-secondary" />
          <h2 className="text-base font-bold text-ink-primary">Honest Integration Status</h2>
          <p className="text-xs text-ink-muted leading-relaxed">
            Every retailer adapter reports live vs demo mode honestly. Unconfigured stores show clear DEMO labels.
          </p>
        </Card>
      </div>

      {health && (
        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink-primary">Live System & Retailer Status</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-surface-border bg-surface-elevated/60 p-3">
              <p className="text-ink-muted">Storage Mode</p>
              <p className="mt-1 font-bold text-ink-primary uppercase">{health.integrations.storageMode}</p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-elevated/60 p-3">
              <p className="text-ink-muted">OpenAI LLM</p>
              <p className="mt-1 font-bold text-ink-primary">
                {health.integrations.openaiConfigured ? 'Configured' : 'Deterministic Fallback (No API Key)'}
              </p>
            </div>
            <div className="rounded-xl border border-surface-border bg-surface-elevated/60 p-3">
              <p className="text-ink-muted">Alert Scheduler</p>
              <p className="mt-1 font-bold text-brand-success flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {health.alertMonitor.running
                  ? `Running (${health.alertMonitor.intervalMinutes}m interval)`
                  : 'Inactive'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {health.retailers.map((r) => (
              <div
                key={r.slug}
                className="flex items-center justify-between rounded-xl border border-surface-border p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-ink-primary">{r.name}</p>
                  <p className="text-ink-muted">{r.domain}</p>
                </div>
                <Badge tone={r.status === 'live' ? 'success' : 'demo'}>
                  {r.status.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-4">
      <h1 className="text-3xl font-bold text-ink-primary">Privacy Policy</h1>
      <p className="text-sm text-ink-muted">
        BuyWise collects only the information needed to deliver price tracking, wishlist saving,
        and AI shopping assistance.
      </p>
      <Card className="p-6 space-y-3 text-sm text-ink-primary leading-relaxed">
        <p>
          <strong>1. Account & Private Data:</strong> When Supabase Row Level Security is enabled,
          your wishlist, price alerts, search history, comparison history, and notifications are
          strictly isolated to your authenticated user ID.
        </p>
        <p>
          <strong>2. URL Security:</strong> Product URLs pasted into BuyWise are validated against
          supported Indian e-commerce domains and never fetched arbitrarily from private networks.
        </p>
        <p>
          <strong>3. AI Requests:</strong> All AI prompts are processed server-side without exposing
          provider API keys in the browser.
        </p>
      </Card>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-4">
      <h1 className="text-3xl font-bold text-ink-primary">Terms of Service</h1>
      <Card className="p-6 space-y-3 text-sm text-ink-primary leading-relaxed">
        <p>
          <strong>1. Price Accuracy & Demo Transparency:</strong> Prices labeled <strong>DEMO</strong>{' '}
          represent sample catalog data when official retailer API credentials are not configured.
          Always verify final checkout pricing and availability directly on the retailer&apos;s page.
        </p>
        <p>
          <strong>2. External Retailer Links:</strong> BuyWise links out to authorized Indian
          retailer product pages. Purchases and returns are governed by the respective retailer&apos;s
          policies.
        </p>
      </Card>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <p className="text-5xl font-extrabold text-brand-primary">404</p>
      <h1 className="text-2xl font-bold text-ink-primary">Page not found</h1>
      <p className="text-sm text-ink-muted">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link to="/" className="inline-block pt-2">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
