import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Bell, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatRelativeTime } from '@/lib/utils';
import type { NotificationItem } from '@/types';
import { Badge, Button, Card } from '@/components/ui/primitives';

export function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .getNotifications()
      .then((res) => setItems(res.notifications))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  const markRead = async (id: string) => {
    await api.markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-primary flex items-center gap-2">
          <Bell className="h-6 w-6 text-brand-primary" />
          Notifications
        </h1>
        <p className="text-sm text-ink-muted">
          Price drop triggers and alert status updates from BuyWise.
        </p>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-surface-elevated animate-pulse" />
      ) : items.length === 0 ? (
        <Card className="p-10 text-center text-sm text-ink-muted">
          No notifications yet. Set a target price alert to get notified when prices drop.
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card
              key={n.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${!n.isRead ? 'border-brand-primary/40' : ''}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge tone={n.type === 'price_drop' ? 'success' : 'primary'}>
                    {n.type === 'price_drop' ? 'PRICE DROP' : 'ALERT'}
                  </Badge>
                  <span className="text-xs text-ink-muted">{formatRelativeTime(n.createdAt)}</span>
                </div>
                <p className="text-sm font-semibold text-ink-primary">{n.title}</p>
                <p className="text-xs text-ink-muted">{n.message}</p>
                {n.productId && (
                  <Link
                    to={`/product/${encodeURIComponent(n.productId)}`}
                    className="inline-block text-xs font-semibold text-brand-primary hover:underline mt-1"
                  >
                    View Product →
                  </Link>
                )}
              </div>

              {!n.isRead && (
                <Button size="sm" variant="outline" onClick={() => void markRead(n.id)}>
                  <Check className="h-3.5 w-3.5" />
                  Mark read
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
