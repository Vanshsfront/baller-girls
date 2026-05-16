import { redirect } from 'next/navigation';
import { isAuthed } from '../../../lib/admin-auth';
import AdminNav from '../../../components/admin/AdminNav';
import EventEditor from '../../../components/admin/EventEditor';

export const dynamic = 'force-dynamic';

export default async function NewEvent() {
  if (!(await isAuthed())) redirect('/admin/login');
  return (
    <div className="admin">
      <div className="admin__head">
        <h1 className="admin__title">New event</h1>
        <AdminNav />
      </div>
      <EventEditor initial={null} mode="new" />
    </div>
  );
}
