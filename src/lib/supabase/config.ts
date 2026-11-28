/**
 * Shared Supabase environment configuration reader.
 * Never provides hardcoded placeholder keys or URLs.
 */
export function getSupabaseConfig(): { url: string; anonKey: string } {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

  if (process.env.VERCEL_ENV === 'production') {
    if (!url || !anonKey || url.includes('placeholder') || anonKey.includes('placeholder')) {
      const refId = `CFG-${Date.now().toString(36).toUpperCase()}`;
      console.error(`[${refId}] Missing or placeholder Supabase configuration in production.`);
      throw new Error(`Service configuration unavailable (${refId}).`);
    }
  }

  return { url, anonKey };
}
