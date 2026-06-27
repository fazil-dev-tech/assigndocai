import { createBrowserClient } from '@supabase/ssr';

export function createClient(url, key) {
  return createBrowserClient(
    url || process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co',
    key || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy'
  );
}
