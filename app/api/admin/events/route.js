import { NextResponse } from 'next/server';
import { supabaseAdmin, isMissingTable } from '../../../lib/supabase-admin';
import { isAuthed } from '../../../lib/admin-auth';

const SETUP_MSG =
  'The `events` table does not exist yet. Run scripts/supabase-schema.sql in the Supabase SQL editor.';

export async function POST(req) {
  if (!(await isAuthed()))
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  if (!supabaseAdmin)
    return NextResponse.json(
      { ok: false, error: 'Supabase service role not configured.' },
      { status: 500 }
    );

  let row;
  try {
    row = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
  }

  if (!row.slug || !row.name) {
    return NextResponse.json(
      { ok: false, error: 'slug and name are required' },
      { status: 422 }
    );
  }

  const { error } = await supabaseAdmin
    .from('events')
    .upsert(row, { onConflict: 'slug' });

  if (error) {
    return NextResponse.json(
      { ok: false, error: isMissingTable(error) ? SETUP_MSG : error.message },
      { status: isMissingTable(error) ? 503 : 400 }
    );
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  if (!(await isAuthed()))
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  if (!supabaseAdmin)
    return NextResponse.json({ ok: false, error: 'Not configured' }, { status: 500 });

  const slug = new URL(req.url).searchParams.get('slug');
  if (!slug)
    return NextResponse.json({ ok: false, error: 'slug required' }, { status: 422 });

  const { error } = await supabaseAdmin.from('events').delete().eq('slug', slug);
  if (error) {
    return NextResponse.json(
      { ok: false, error: isMissingTable(error) ? SETUP_MSG : error.message },
      { status: isMissingTable(error) ? 503 : 400 }
    );
  }
  return NextResponse.json({ ok: true });
}
