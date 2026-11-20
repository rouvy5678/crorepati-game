// src/lib/supabase/client.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from './types';

let supabaseInstance: SupabaseClient<Database> | null = null;

export function getPublishableKey(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getPublishableKey();
  return !!(
    url &&
    key &&
    url.startsWith('https://') &&
    key.length > 20
  );
}

export function getSupabaseBrowserClient(): SupabaseClient<Database> | null {
  if (typeof window === 'undefined') return null;

  if (!isSupabaseConfigured()) {
    return null;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = getPublishableKey()!;

  if (!supabaseInstance) {
    supabaseInstance = createClient<Database>(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 20,
        },
      },
      // The application session remains in an HttpOnly cookie. This callback
      // obtains short-lived Supabase-signed Realtime JWTs from the server.
      accessToken: async () => {
        const response = await fetch('/api/auth/realtime-token', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Realtime session is not authorized.');
        const result = await response.json();
        if (typeof result.token !== 'string') throw new Error('Realtime token is unavailable.');
        return result.token;
      },
    });
  }

  return supabaseInstance;
}
