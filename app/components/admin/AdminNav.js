'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const items = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/events', label: 'Events' },
    { href: '/admin/registrations', label: 'Registrations' },
  ];

  async function logout() {
    await fetch('/api/admin/login', { method: 'DELETE' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <div className="admin__bar">
      {items.map((it) => {
        const active =
          it.href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`admin__link ${active ? 'is-active' : ''}`}
          >
            {it.label}
          </Link>
        );
      })}
      <Link href="/" className="admin__link">
        View site ↗
      </Link>
      <button className="admin__link" onClick={logout}>
        Log out
      </button>
    </div>
  );
}
