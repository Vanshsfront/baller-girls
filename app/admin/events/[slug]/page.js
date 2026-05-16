import { redirect, notFound } from 'next/navigation';
import { isAuthed } from '../../../lib/admin-auth';
import { supabaseAdmin } from '../../../lib/supabase-admin';
import AdminNav from '../../../components/admin/AdminNav';
import EventEditor from '../../../components/admin/EventEditor';

export const dynamic = 'force-dynamic';

export default async function EditEvent({ params }) {
  if (!(await isAuthed())) redirect('/admin/login');
  const { slug } = await params;

  let initial = null;
  if (supabaseAdmin) {
    const { data } = await supabaseAdmin
      .from('events')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();
    initial = data || null;
  }
  if (!initial) notFound();

  return (
    <div className="admin">
      <div className="admin__head">
        <h1 className="admin__title">Edit · {initial.name}</h1>
        <AdminNav />
      </div>
      <EventEditor initial={initial} mode="edit" />
    </div>
  );
}
