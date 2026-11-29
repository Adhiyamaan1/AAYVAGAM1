// src/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';

// The Vite build injects environment variables that start with VITE_
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Export a single supabase instance that can be imported anywhere
export const supabase = createClient(supabaseUrl, supabaseAnonKey);