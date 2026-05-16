import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAuthed } from '../../lib/admin-auth';
import { supabaseAdmin, isMissingTable } from '../../lib/supabase-admin';
import AdminNav from '../../components/admin/AdminNav';
import DeleteEventButton from '../../components/admin/DeleteEventButton';

export const dynamic = 'force-dynamic';

export default async function AdminEvents() {
  if (!(await isAuthed())) redirect('/admin/login');

  let rows = [];
  let needsSetup = false;
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('events')
      .select('slug,name,sport,status,dateLabel,sponsors')
      .order('date', { ascending: false });
    if (error && isMissingTable(error)) needsSetup = true;
    else rows = data ?? [];
  }

  return (
    <div className="admin">
      <div className="admin__head">
        <h1 className="admin__title">Events</h1>
        <AdminNav />
      </div>

      {needsSetup && (
        <div className="admin-notice">
          The <code>events</code> table doesn&apos;t exist yet. Run{' '}
          <code>scripts/supabase-schema.sql</code> in Supabase, then{' '}
          <code>node scripts/seed-events.mjs</code> to import the built-in
          editions - or create one below.
        </div>
      )}

      <div style={{ marginBottom: 22 }}>
        <Link href="/admin/events/new" className="btn btn--pink">
          + New event
        </Link>
      </div>

      {rows.length === 0 && !needsSetup ? (
        <div className="admin-card">
          <p>No events yet. Create your first edition.</p>
        </div>
      ) : (
        <div className="admin-table__wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Sport</th>
                <th>Status</th>
                <th>When</th>
                <th>Sponsors</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.slug}>
                  <td>
                    <b>{r.name}</b>
                    <br />
                    <span style={{ color: 'var(--ink-soft)', fontSize: '0.8rem' }}>
                      /{r.slug}
                    </span>
                  </td>
                  <td>{r.sport}</td>
                  <td>{r.status}</td>
                  <td>{r.dateLabel}</td>
                  <td>{r.sponsors?.length ?? 0}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Link href={`/admin/events/${r.slug}`} className="admin__link">
                      Edit
                    </Link>
                    <DeleteEventButton slug={r.slug} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
