import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { BuyWiseLogo } from '@/components/ui/BuyWiseLogo';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { getFrontendSupabase } from '@/lib/supabase';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';

export function AuthPage({ mode }: { mode: 'login' | 'signup' | 'forgot' }) {
  const { signIn, signUp, authMode } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
        navigate('/dashboard');
      } else if (mode === 'signup') {
        await signUp(email, password, fullName);
        navigate('/dashboard');
      } else {
        const sb = getFrontendSupabase();
        if (sb) {
          const { error: sbErr } = await sb.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`,
          });
          if (sbErr) throw new Error(sbErr.message);
          setInfo('Password reset link sent to your email.');
        } else {
          const res = await api.localResetPassword({ email, newPassword });
          setInfo(res.message);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card className="p-7 space-y-5">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <BuyWiseLogo size="lg" showWordmark={false} />
          </div>
          <h1 className="text-2xl font-bold text-ink-primary">
            {mode === 'login'
              ? 'Welcome back to BuyWise'
              : mode === 'signup'
                ? 'Create your BuyWise account'
                : 'Reset your password'}
          </h1>
          <div className="flex justify-center">
            <Badge tone={authMode === 'supabase' ? 'success' : 'demo'}>
              {authMode === 'supabase' ? 'Supabase Auth Active' : 'Local Dev Auth Mode'}
            </Badge>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="flex items-start gap-2 rounded-xl border border-brand-success/30 bg-brand-success/10 p-3 text-xs text-brand-success">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-ink-primary mb-1.5">
                Full Name
              </label>
              <Input
                id="auth-name"
                type="text"
                autoComplete="name"
                required
                placeholder="Aarav Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-ink-primary mb-1.5">
              Email Address
            </label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {mode !== 'forgot' ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className="text-xs font-semibold text-ink-primary">
                  Password
                </label>
                {mode === 'login' && (
                  <Link to="/forgot-password" className="text-xs font-medium text-brand-primary hover:underline">
                    Forgot password?
                  </Link>
                )}
              </div>
              <Input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          ) : (
            authMode === 'local_dev' && (
              <div>
                <label htmlFor="auth-new-pw" className="block text-xs font-semibold text-ink-primary mb-1.5">
                  New Password
                </label>
                <Input
                  id="auth-new-pw"
                  type="password"
                  required
                  minLength={6}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            )
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Reset Password'}
          </Button>
        </form>

        <div className="text-center text-xs text-ink-muted pt-2 border-t border-surface-border">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="font-semibold text-brand-primary hover:underline">
                Sign up
              </Link>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-primary hover:underline">
                Sign in
              </Link>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
