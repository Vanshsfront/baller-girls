import { supabase } from './supabase';
import { EVENTS } from './events';

/* Read layer with graceful fallback.
   - If the Supabase `events` table exists and returns rows, use it.
   - Otherwise (Phase A: table not yet provisioned), fall back to the
     local seed in lib/events.js. The Phase B admin panel writes rows
     in this exact shape, so callers never change.

   The result is memoised per process so a single `next build` (which
   renders many pages) makes at most one Supabase round-trip. */

let cache = null;
let cacheAt = 0;
const TTL_MS = 30_000; // reused within a build; refreshes ~30s after admin edits

async function fromSupabase() {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getEvents() {
  if (cache && Date.now() - cacheAt < TTL_MS) return cache;
  const remote = await fromSupabase();
  cache = remote ?? EVENTS;
  cacheAt = Date.now();
  return cache;
}

export async function getEvent(slug) {
  const all = await getEvents();
  return all.find((e) => e.slug === slug) ?? null;
}

export function eventSlugs() {
  return EVENTS.map((e) => e.slug);
}
