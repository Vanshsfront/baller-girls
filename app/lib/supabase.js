import { createClient } from '@supabase/supabase-js';

// Browser/read client - uses the public anon key only. The service-role key is
// never imported here; it stays server-side for the Phase B admin write paths.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase = url && anon ? createClient(url, anon) : null;
