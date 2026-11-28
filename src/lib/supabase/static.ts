import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { getSupabaseConfig } from './config';

/**
 * Public, cookie-free Supabase client for build-time static generation (SSG)
 * and Incremental Static Regeneration (ISR).
 *
 * CRITICAL PERFORMANCE GUARANTEE:
 * Does NOT call next/headers `cookies()`. This allows marketing pages,
 * catalog listings, sitemaps, and pricing to be prerendered as static HTML
 * and cached at the Vercel Edge CDN with X-Vercel-Cache: HIT.
 */
export function createStaticClient() {
  const { url, anonKey } = getSupabaseConfig();

  return createSupabaseClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
