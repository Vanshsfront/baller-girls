/* Seed Supabase `events` from the built-in editions in app/lib/events.js.
   Prereq: run scripts/supabase-schema.sql first.
   Usage:  node scripts/seed-events.mjs                                  */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { EVENTS } from '../app/lib/events.js';

const here = dirname(fileURLToPath(import.meta.url));

// Minimal .env.local loader (no dependency on dotenv).
const env = {};
try {
  for (const line of readFileSync(join(here, '..', '.env.local'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (m && !line.trimStart().startsWith('#')) env[m[1]] = m[2];
  }
} catch {
  /* fall back to process.env */
}

const url = env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

const { error } = await supabase
  .from('events')
  .upsert(EVENTS, { onConflict: 'slug' });

if (error) {
  console.error('Seed failed:', error.message);
  if (/does not exist|find the table/i.test(error.message)) {
    console.error('→ Run scripts/supabase-schema.sql in the Supabase SQL editor first.');
  }
  process.exit(1);
}

console.log(`✓ Seeded ${EVENTS.length} events into Supabase.`);
