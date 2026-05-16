import { NextResponse } from 'next/server';
import { supabase } from '../../lib/supabase';

/* Registration intake.
   Phase A: validates server-side and attempts a Supabase insert into a
   `registrations` table. If that table/policy isn't provisioned yet
   (Phase B), we still return ok so the UX completes - `persisted` tells
   the truth about whether it actually hit the DB. */

const REQUIRED = [
  'eventSlug',
  'teamName',
  'category',
  'captainName',
  'captainPhone',
  'captainEmail',
  'city',
];

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
  }

  const missing = REQUIRED.filter((k) => !String(body[k] ?? '').trim());
  if (missing.length) {
    return NextResponse.json(
      { ok: false, error: `Missing required fields: ${missing.join(', ')}` },
      { status: 422 }
    );
  }
  if (!/^\S+@\S+\.\S+$/.test(body.captainEmail)) {
    return NextResponse.json(
      { ok: false, error: 'Enter a valid email address' },
      { status: 422 }
    );
  }

  const row = {
    event_slug: body.eventSlug,
    team_name: body.teamName,
    category: body.category,
    captain_name: body.captainName,
    captain_phone: body.captainPhone,
    captain_email: body.captainEmail,
    city: body.city,
    player_count: Number(body.playerCount) || null,
    players: body.players || null,
    instagram: body.instagram || null,
    referral: body.referral || null,
    created_at: new Date().toISOString(),
  };

  let persisted = false;
  if (supabase) {
    try {
      const { error } = await supabase.from('registrations').insert(row);
      persisted = !error;
    } catch {
      persisted = false;
    }
  }

  if (!persisted) {
    // Visible in server logs until the Phase B `registrations` table exists.
    console.log('[registration:pending-db]', JSON.stringify(row));
  }

  return NextResponse.json({ ok: true, persisted });
}
