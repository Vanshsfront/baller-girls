import { NextResponse } from 'next/server';

/* Next.js 16 renamed `middleware` → `proxy` (file: proxy.js, fn: proxy).
   Fast UX redirect for the admin area; the real authorization check
   lives in each admin page/API (Node runtime). This just bounces
   unauthenticated visitors to the login screen. */
export function proxy(req) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login' || pathname.startsWith('/api/admin/login')) {
    return NextResponse.next();
  }
  const token = process.env.ADMIN_TOKEN;
  const cookie = req.cookies.get('bg_admin')?.value;
  if (!token || cookie !== token) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
