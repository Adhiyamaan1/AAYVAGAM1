import { createClient, SupabaseClient } from '@supabase/supabase-js';

// The Vite build injects environment variables that start with VITE_
const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string) || '';
// Strip accidental trailing /rest/v1 or slashes to ensure valid base URL
export const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
export const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || '';

// Export a single supabase instance that can be imported anywhere
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null;
