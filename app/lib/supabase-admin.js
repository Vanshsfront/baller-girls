import 'server-only';
import { createClient } from '@supabase/supabase-js';

/* Service-role client. Bypasses RLS - server-side ONLY. `server-only`
   makes the build fail loudly if this is ever imported into a client
   component, so the key can never reach the browser. */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin =
  url && serviceKey
    ? createClient(url, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

// Distinguishes "no rows / fallback" from "table not provisioned yet".
export function isMissingTable(error) {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    /relation .* does not exist/i.test(error.message || '') ||
    /could not find the table/i.test(error.message || '')
  );
}
