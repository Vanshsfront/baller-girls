import { NextResponse } from 'next/server';
import { ADMIN_COOKIE } from '../../../lib/admin-auth';

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const expected = process.env.ADMIN_PASSWORD;
  const token = process.env.ADMIN_TOKEN;
  if (!expected || !token) {
    return NextResponse.json(
      { ok: false, error: 'Admin not configured (set ADMIN_PASSWORD / ADMIN_TOKEN).' },
      { status: 500 }
    );
  }
  if (String(body.password ?? '') !== expected) {
    return NextResponse.json(
      { ok: false, error: 'Incorrect password.' },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12, // 12h
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
