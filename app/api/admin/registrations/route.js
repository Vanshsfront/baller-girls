import { NextResponse } from 'next/server';
import { supabaseAdmin, isMissingTable } from '../../../lib/supabase-admin';
import { isAuthed } from '../../../lib/admin-auth';

export async function GET() {
  if (!(await isAuthed()))
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  if (!supabaseAdmin)
    return NextResponse.json({ ok: false, error: 'Not configured' }, { status: 500 });

  const { data, error } = await supabaseAdmin
    .from('registrations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingTable(error)) {
      return NextResponse.json({ ok: true, rows: [], pending: true });
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true, rows: data ?? [] });
}
