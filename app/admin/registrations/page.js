import { redirect } from 'next/navigation';
import { isAuthed } from '../../lib/admin-auth';
import { supabaseAdmin, isMissingTable } from '../../lib/supabase-admin';
import AdminNav from '../../components/admin/AdminNav';

export const dynamic = 'force-dynamic';

export default async function AdminRegistrations() {
  if (!(await isAuthed())) redirect('/admin/login');

  let rows = [];
  let pending = false;
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });
    if (error && isMissingTable(error)) pending = true;
    else rows = data ?? [];
  }

  return (
    <div className="admin">
      <div className="admin__head">
        <h1 className="admin__title">Registrations</h1>
        <AdminNav />
      </div>

      {pending && (
        <div className="admin-notice">
          The <code>registrations</code> table doesn&apos;t exist yet. Run{' '}
          <code>scripts/supabase-schema.sql</code> in Supabase. Submissions are
          logged server-side until then.
        </div>
      )}

      {rows.length === 0 && !pending ? (
        <div className="admin-card">
          <p>No registrations yet.</p>
        </div>
      ) : rows.length > 0 ? (
        <div className="admin-table__wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Team</th>
                <th>Event</th>
                <th>Category</th>
                <th>Captain</th>
                <th>Contact</th>
                <th>City</th>
                <th>Players</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.team_name}</b></td>
                  <td>{r.event_slug}</td>
                  <td>{r.category}</td>
                  <td>{r.captain_name}</td>
                  <td>
                    {r.captain_email}
                    <br />
                    <span style={{ color: 'var(--ink-soft)', fontSize: '0.8rem' }}>
                      {r.captain_phone}
                    </span>
                  </td>
                  <td>{r.city}</td>
                  <td>{r.player_count ?? '-'}</td>
                  <td>
                    {r.created_at
                      ? new Date(r.created_at).toLocaleDateString()
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
