import 'server-only';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'bg_admin';

/* The session cookie holds ADMIN_TOKEN, set only after a correct
   password. Every admin page + mutating API re-checks this server-side
   (middleware is just a fast redirect, not the security boundary). */
export async function isAuthed() {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return false;
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === token;
}
