import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRightLeft, Bell, Heart, History, LayoutDashboard, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatInr, formatRelativeTime } from '@/lib/utils';
import { Badge, Button, Card } from '@/components/ui/primitives';

export function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<Awaited<ReturnType<typeof api.getDashboard>> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .getDashboard()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [user]);

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-brand-primary" />
            Welcome, {data?.profile.fullName || user?.fullName}
          </h1>
          <p className="text-sm text-ink-muted">
            Overview of your tracked products, price alerts, wishlist, and comparison history.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/tracker"><Button size="sm" variant="outline">Manage Alerts</Button></Link>
          <Link to="/profile"><Button size="sm">Profile & Preferences</Button></Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-surface-elevated animate-pulse" />
          ))}
        </div>
      ) : (
        data && (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Card className="p-4">
                <p className="text-xs text-ink-muted flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5 text-red-500" /> Wishlist Items
                </p>
                <p className="mt-2 text-2xl font-bold text-ink-primary">{data.summary.wishlistCount}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-ink-muted flex items-center gap-1.5">
                  <Bell className="h-3.5 w-3.5 text-brand-primary" /> Active Alerts
                </p>
                <p className="mt-2 text-2xl font-bold text-ink-primary">{data.summary.activeAlertsCount}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-ink-muted">Triggered Alerts</p>
                <p className="mt-2 text-2xl font-bold text-brand-success">{data.summary.triggeredAlertsCount}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-ink-muted">Unread Notifications</p>
                <p className="mt-2 text-2xl font-bold text-brand-primary">{data.summary.unreadNotificationsCount}</p>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Recent Searches */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                    <Search className="h-4 w-4 text-brand-primary" /> Recent Searches
                  </h2>
                </div>
                {data.searchHistory.length === 0 ? (
                  <p className="text-xs text-ink-muted">No recent searches recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-surface-border text-xs">
                    {data.searchHistory.slice(0, 6).map((s) => (
                      <li key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                        <Link
                          to={`/search?q=${encodeURIComponent(s.query)}`}
                          className="font-medium text-ink-primary hover:text-brand-primary truncate"
                        >
                          {s.query}
                        </Link>
                        <span className="text-ink-muted shrink-0">
                          {s.resultsCount} results · {formatRelativeTime(s.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              {/* Comparison History */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                    <ArrowRightLeft className="h-4 w-4 text-brand-primary" /> Comparison History
                  </h2>
                </div>
                {data.comparisonHistory.length === 0 ? (
                  <p className="text-xs text-ink-muted">No side-by-side comparisons recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-surface-border text-xs">
                    {data.comparisonHistory.slice(0, 6).map((c) => (
                      <li key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                        <Link
                          to={`/compare?ids=${encodeURIComponent(c.productIds.join(','))}`}
                          className="font-medium text-ink-primary hover:text-brand-primary truncate"
                        >
                          {c.title}
                        </Link>
                        <span className="text-ink-muted shrink-0">
                          {formatInr(c.lowestPrice)} · {formatRelativeTime(c.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              {/* Active Price Alerts */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                    <History className="h-4 w-4 text-brand-primary" /> Tracked Price Alerts
                  </h2>
                  <Link to="/tracker" className="text-xs font-semibold text-brand-primary hover:underline">
                    View all
                  </Link>
                </div>
                {data.alerts.length === 0 ? (
                  <p className="text-xs text-ink-muted">No active price alerts.</p>
                ) : (
                  <ul className="divide-y divide-surface-border text-xs">
                    {data.alerts.slice(0, 5).map((a) => (
                      <li key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                        <Link
                          to={`/product/${encodeURIComponent(a.productId)}`}
                          className="font-medium text-ink-primary hover:text-brand-primary truncate"
                        >
                          {a.productTitle}
                        </Link>
                        <div className="flex items-center gap-2 shrink-0">
                          <span>Target {formatInr(a.targetPrice)}</span>
                          <Badge tone={a.status === 'triggered' ? 'success' : 'primary'}>
                            {a.status}
                          </Badge>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              {/* Wishlist Preview */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-ink-primary flex items-center gap-2">
                    <Heart className="h-4 w-4 text-red-500" /> Saved Wishlist
                  </h2>
                  <Link to="/wishlist" className="text-xs font-semibold text-brand-primary hover:underline">
                    View all
                  </Link>
                </div>
                {data.wishlist.length === 0 ? (
                  <p className="text-xs text-ink-muted">No saved wishlist products yet.</p>
                ) : (
                  <ul className="divide-y divide-surface-border text-xs">
                    {data.wishlist.slice(0, 5).map((w) => (
                      <li key={w.id} className="py-2.5 flex items-center justify-between gap-2">
                        <Link
                          to={`/product/${encodeURIComponent(w.productId)}`}
                          className="font-medium text-ink-primary hover:text-brand-primary truncate"
                        >
                          {w.productTitle}
                        </Link>
                        <span className="font-semibold text-ink-primary shrink-0">
                          {formatInr(w.savedPrice)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )
      )}
    </div>
  );
}
