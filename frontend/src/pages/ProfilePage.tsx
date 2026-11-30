import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LogOut, Monitor, Moon, Sun, User } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme, type ThemePreference } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { Button, Card, Input } from '@/components/ui/primitives';

export function ProfilePage() {
  const { user, profile, loading: authLoading, signOut, refreshProfile } = useAuth();
  const { preference, setPreference } = useTheme();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [inAppNotifications, setInAppNotifications] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setEmailNotifications(profile.emailNotifications);
      setInAppNotifications(profile.inAppNotifications);
    }
  }, [profile]);

  if (!authLoading && !user) return <Navigate to="/login" replace />;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({ fullName, emailNotifications, inAppNotifications });
      await refreshProfile();
      pushToast('Profile preferences updated', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const themeOptions: Array<{ value: ThemePreference; label: string; icon: React.ReactNode }> = [
    { value: 'system', label: 'System', icon: <Monitor className="h-4 w-4" /> },
    { value: 'light', label: 'Light', icon: <Sun className="h-4 w-4" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary flex items-center gap-2">
            <User className="h-6 w-6 text-brand-primary" />
            Profile & Preferences
          </h1>
          <p className="text-sm text-ink-muted">Manage account details, alert delivery, and theme.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-ink-primary mb-1.5">
                Full Name
              </label>
              <Input
                id="prof-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="block text-xs font-semibold text-ink-primary mb-1.5">
                Email Address
              </label>
              <Input id="prof-email" value={user?.email || ''} disabled className="opacity-70" />
            </div>
          </div>

          <div className="border-t border-surface-border pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Notification Preferences
            </p>
            <label className="flex items-center gap-2.5 text-sm text-ink-primary cursor-pointer">
              <input
                type="checkbox"
                checked={inAppNotifications}
                onChange={(e) => setInAppNotifications(e.target.checked)}
              />
              In-app price drop alerts
            </label>
            <label className="flex items-center gap-2.5 text-sm text-ink-primary cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
              />
              Email price drop notifications (requires SMTP configuration)
            </label>
          </div>

          <div className="border-t border-surface-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
              Appearance Theme
            </p>
            <div className="inline-flex rounded-xl border border-surface-border bg-surface-elevated p-1">
              {themeOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPreference(opt.value)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    preference === opt.value
                      ? 'bg-surface-card text-brand-primary shadow-sm'
                      : 'text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
