import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAuthed } from '../lib/admin-auth';
import { supabaseAdmin, isMissingTable } from '../lib/supabase-admin';
import AdminNav from '../components/admin/AdminNav';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  if (!(await isAuthed())) redirect('/admin/login');

  let eventCount = null;
  let regCount = null;
  let needsSetup = false;

  if (supabaseAdmin) {
    const ev = await supabaseAdmin
      .from('events')
      .select('slug', { count: 'exact', head: true });
    if (ev.error && isMissingTable(ev.error)) needsSetup = true;
    else eventCount = ev.count ?? 0;

    const rg = await supabaseAdmin
      .from('registrations')
      .select('id', { count: 'exact', head: true });
    if (!rg.error) regCount = rg.count ?? 0;
  }

  return (
    <div className="admin">
      <div className="admin__head">
        <h1 className="admin__title">Dashboard</h1>
        <AdminNav />
      </div>

      {needsSetup && (
        <div className="admin-notice">
          Database not provisioned yet. Run{' '}
          <code>scripts/supabase-schema.sql</code> in the Supabase SQL editor,
          then <Link href="/admin/events">seed your first event</Link>. Until
          then the public site serves the built-in seed.
        </div>
      )}

      <div className="admin-grid">
        <Link href="/admin/events" className="admin-card">
          <h3>Events</h3>
          <p>
            {eventCount == null ? '-' : eventCount} in database · add &amp; edit
            editions and their sponsors
          </p>
        </Link>
        <Link href="/admin/events/new" className="admin-card">
          <h3>+ New event</h3>
          <p>Create a new WeBall edition</p>
        </Link>
        <Link href="/admin/registrations" className="admin-card">
          <h3>Registrations</h3>
          <p>
            {regCount == null ? '-' : regCount} team{regCount === 1 ? '' : 's'}{' '}
            registered
          </p>
        </Link>
      </div>
    </div>
  );
}
