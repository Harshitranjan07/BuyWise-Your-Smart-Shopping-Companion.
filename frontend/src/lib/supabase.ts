import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isFrontendSupabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getFrontendSupabase(): SupabaseClient | null {
  if (!isFrontendSupabaseConfigured) return null;
  if (!client) {
    client = createClient(url, anonKey);
  }
  return client;
}
