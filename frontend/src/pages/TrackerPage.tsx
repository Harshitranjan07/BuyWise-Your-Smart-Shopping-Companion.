import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Clock, Pause, Play, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatInr, formatRelativeTime } from '@/lib/utils';
import type { CanonicalProduct, MonitorStatus, PriceAlert } from '@/types';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';

export function TrackerPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [monitor, setMonitor] = useState<MonitorStatus | null>(null);
  const [catalog, setCatalog] = useState<CanonicalProduct[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [runningCheck, setRunningCheck] = useState(false);

  const loadData = async () => {
    try {
      const m = await api.getMonitorStatus();
      setMonitor(m.monitor);
      if (user) {
        const res = await api.getAlerts();
        setAlerts(res.alerts);
        setMonitor(res.monitor);
      }
    } catch {
      // Ignore load error
    }
  };

  useEffect(() => {
    void loadData();
    api.searchProducts({ limit: 30 }).then((r) => setCatalog(r.items)).catch(() => {});
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !targetPrice) return;
    try {
      await api.createAlert({ productId: selectedProductId, targetPrice: Number(targetPrice) });
      setSelectedProductId('');
      setTargetPrice('');
      pushToast('Price alert created', 'success');
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create alert', 'error');
    }
  };

  const handleTogglePause = async (alert: PriceAlert) => {
    const nextStatus = alert.status === 'paused' ? 'active' : 'paused';
    try {
      await api.updateAlert(alert.id, { status: nextStatus });
      pushToast(`Alert ${nextStatus}`, 'info');
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleSaveEdit = async (id: string) => {
    const num = Number(editPrice);
    if (!Number.isFinite(num) || num <= 0) return;
    try {
      await api.updateAlert(id, { targetPrice: num, status: 'active' });
      setEditingId(null);
      pushToast('Target price updated', 'success');
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update target', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteAlert(id);
      pushToast('Alert deleted', 'info');
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to delete alert', 'error');
    }
  };

  const handleRunCheck = async () => {
    setRunningCheck(true);
    try {
      const res = await api.runAlertCheck();
      setMonitor(res.monitor);
      pushToast(
        `Checked ${res.summary.checkedCount} alert(s); ${res.summary.triggeredCount} triggered.`,
        'success'
      );
      await loadData();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Check cycle failed', 'error');
    } finally {
      setRunningCheck(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary flex items-center gap-2">
            <BellRing className="h-6 w-6 text-brand-primary" />
            Price Tracker & Alerts
          </h1>
          <p className="text-sm text-ink-muted">
            Set target prices and let BuyWise&apos;s scheduled backend monitor watch for drops.
          </p>
        </div>

        {monitor && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-surface-border bg-surface-card px-3.5 py-2 text-xs">
            <Clock className="h-3.5 w-3.5 text-brand-primary" />
            <span>
              Scheduler:{' '}
              <strong className={monitor.running ? 'text-brand-success' : 'text-ink-muted'}>
                {monitor.running ? `Active (every ${monitor.intervalMinutes}m)` : 'Stopped'}
              </strong>
            </span>
            {monitor.lastRunAt && (
              <span className="text-ink-muted">· Last run {formatRelativeTime(monitor.lastRunAt)}</span>
            )}
            {user && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRunCheck}
                disabled={runningCheck}
                className="ml-2"
              >
                <RefreshCw className={`h-3 w-3 ${runningCheck ? 'animate-spin' : ''}`} />
                Run Check Now
              </Button>
            )}
          </div>
        )}
      </div>

      {!user ? (
        <Card className="p-8 text-center space-y-3">
          <h2 className="text-lg font-semibold text-ink-primary">Sign in to manage Price Alerts</h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Create an account to save target-price alerts, view triggered price drops, and receive in-app or email notifications.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/login"><Button variant="outline">Login</Button></Link>
            <Link to="/signup"><Button>Create Account</Button></Link>
          </div>
        </Card>
      ) : (
        <>
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-ink-primary mb-3">Create New Price Alert</h2>
            <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <select
                aria-label="Select product to track"
                required
                value={selectedProductId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedProductId(id);
                  const found = catalog.find((p) => p.id === id);
                  if (found?.lowestPrice) {
                    setTargetPrice(String(Math.round(found.lowestPrice * 0.92)));
                  }
                }}
                className="sm:col-span-6 rounded-xl border border-surface-border bg-surface-bg px-3.5 py-2.5 text-sm text-ink-primary"
              >
                <option value="">Choose a product & variant...</option>
                {catalog.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.variant}) — {formatInr(p.lowestPrice)}
                  </option>
                ))}
              </select>

              <Input
                type="number"
                min={1}
                required
                placeholder="Target Price (₹)"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="sm:col-span-4"
              />

              <Button type="submit" className="sm:col-span-2">
                <Plus className="h-4 w-4" />
                Track
              </Button>
            </form>
          </Card>

          {alerts.length === 0 ? (
            <Card className="p-10 text-center text-sm text-ink-muted">
              No price alerts yet. Pick a product above or click &ldquo;Track Price Alert&rdquo; on any product page.
            </Card>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <Card key={alert.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/product/${encodeURIComponent(alert.productId)}`}
                        className="text-sm font-bold text-ink-primary hover:text-brand-primary"
                      >
                        {alert.productTitle}
                      </Link>
                      <Badge
                        tone={
                          alert.status === 'triggered'
                            ? 'success'
                            : alert.status === 'paused'
                              ? 'neutral'
                              : 'primary'
                        }
                      >
                        {alert.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-muted">
                      Variant: {alert.productVariant} · Current lowest:{' '}
                      <strong className="text-ink-primary">{formatInr(alert.currentPrice)}</strong> · Target:{' '}
                      <strong className="text-brand-primary">{formatInr(alert.targetPrice)}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {editingId === alert.id ? (
                      <>
                        <Input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-28 h-8 text-xs"
                        />
                        <Button size="sm" onClick={() => void handleSaveEdit(alert.id)}>
                          Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingId(alert.id);
                            setEditPrice(String(alert.targetPrice));
                          }}
                        >
                          Edit Target
                        </Button>
                        {alert.status !== 'triggered' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void handleTogglePause(alert)}
                          >
                            {alert.status === 'paused' ? (
                              <>
                                <Play className="h-3.5 w-3.5" /> Resume
                              </>
                            ) : (
                              <>
                                <Pause className="h-3.5 w-3.5" /> Pause
                              </>
                            )}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Delete alert"
                          onClick={() => void handleDelete(alert.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
