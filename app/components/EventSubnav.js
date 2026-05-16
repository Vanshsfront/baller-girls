'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function EventSubnav({ slug }) {
  const pathname = usePathname();
  const base = `/events/${slug}`;
  const items = [
    { href: base, label: 'Overview' },
    { href: `${base}/live`, label: 'Live Match' },
    { href: `${base}/fixtures`, label: 'Fixtures' },
    { href: `${base}/schedule`, label: 'Schedule' },
    { href: `${base}/sponsors`, label: 'Sponsors' },
    { href: `${base}/register`, label: 'Register' },
  ];

  return (
    <div className="subnav">
      <div className="subnav__inner">
        {items.map((it) => {
          const active =
            it.href === base ? pathname === base : pathname === it.href;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={active ? 'is-active' : ''}
            >
              {it.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
