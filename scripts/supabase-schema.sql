-- ============================================================
-- Baller Girls — Supabase schema (Phase B bridge)
-- Run this in the Supabase SQL editor to enable real persistence
-- and the admin panel. Until then the site reads lib/events.js.
--
-- Column shape matches lib/events.js exactly, so lib/data.js
-- starts returning DB rows the moment `events` has rows — no
-- code change needed.
-- ============================================================

create table if not exists events (
  slug         text primary key,
  name         text not null,
  sport        text,
  edition      text,
  status       text default 'upcoming',          -- live | upcoming | past
  city         text,
  venue        text,
  date         date,
  "dateLabel"  text,
  time         text,
  "prizePool"  text,
  "entryFees"  jsonb default '{}'::jsonb,         -- { mens, womens }
  tagline      text,
  about        jsonb default '[]'::jsonb,         -- string[]
  highlights   jsonb default '[]'::jsonb,         -- string[]
  "liveMatch"  jsonb,                             -- { teamA, teamB, ... } | null
  fixtures     jsonb default '[]'::jsonb,
  schedule     jsonb default '[]'::jsonb,
  sponsors     jsonb default '[]'::jsonb,         -- [{ name, tier }]
  created_at   timestamptz default now()
);

create table if not exists registrations (
  id            uuid primary key default gen_random_uuid(),
  event_slug    text references events(slug) on delete set null,
  team_name     text not null,
  category      text,
  captain_name  text,
  captain_phone text,
  captain_email text,
  city          text,
  player_count  int,
  players       text,
  instagram     text,
  referral      text,
  created_at    timestamptz default now()
);

-- ---- Row Level Security ----
alter table events        enable row level security;
alter table registrations enable row level security;

-- Public (anon) can READ events — drives the live site.
create policy "events public read"
  on events for select
  to anon using (true);

-- Public (anon) can INSERT a registration, but cannot read them back.
create policy "registrations public insert"
  on registrations for insert
  to anon with check (true);

-- Writes to events + reading registrations are server-only via the
-- service-role key (bypasses RLS) — wired up in the Phase B admin panel.
