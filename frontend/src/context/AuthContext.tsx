import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getStoredAuthToken, setStoredAuthToken } from '@/lib/api';
import { getFrontendSupabase, isFrontendSupabaseConfigured } from '@/lib/supabase';
import type { UserProfile } from '@/types';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  loading: boolean;
  authMode: 'supabase' | 'local_dev';
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const authMode: 'supabase' | 'local_dev' = isFrontendSupabaseConfigured ? 'supabase' : 'local_dev';

  const refreshProfile = async () => {
    try {
      const me = await api.getMe();
      setUser(me.user);
      setProfile(me.profile);
    } catch {
      setUser(null);
      setProfile(null);
      setStoredAuthToken(null);
    }
  };

  useEffect(() => {
    let active = true;

    async function init() {
      const sb = getFrontendSupabase();
      if (sb) {
        const { data } = await sb.auth.getSession();
        if (data.session?.access_token) {
          setStoredAuthToken(data.session.access_token);
          if (active) await refreshProfile();
        }
        sb.auth.onAuthStateChange((_event, session) => {
          setStoredAuthToken(session?.access_token || null);
          if (session?.access_token) {
            void refreshProfile();
          } else {
            setUser(null);
            setProfile(null);
          }
        });
      } else if (getStoredAuthToken()) {
        if (active) await refreshProfile();
      }
      if (active) setLoading(false);
    }

    void init();
    return () => {
      active = false;
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const sb = getFrontendSupabase();
    if (sb) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      setStoredAuthToken(data.session?.access_token || null);
      await refreshProfile();
      return;
    }
    const res = await api.localLogin({ email, password });
    setStoredAuthToken(res.token);
    await refreshProfile();
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const sb = getFrontendSupabase();
    if (sb) {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw new Error(error.message);
      if (data.session?.access_token) {
        setStoredAuthToken(data.session.access_token);
        await refreshProfile();
      }
      return;
    }
    const res = await api.localSignup({ email, password, fullName });
    setStoredAuthToken(res.token);
    await refreshProfile();
  };

  const signOut = async () => {
    const sb = getFrontendSupabase();
    if (sb) {
      await sb.auth.signOut();
    }
    setStoredAuthToken(null);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, authMode, signIn, signUp, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
