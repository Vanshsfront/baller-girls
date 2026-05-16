'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DeleteEventButton({ slug }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!confirm(`Delete event "${slug}"? This cannot be undone.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/events?slug=${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    setBusy(false);
    if (res.ok) {
      router.refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      alert(d.error || 'Delete failed.');
    }
  }

  return (
    <button
      className="admin__link"
      onClick={onDelete}
      disabled={busy}
      style={{ color: 'var(--pink-deep)' }}
    >
      {busy ? '…' : 'Delete'}
    </button>
  );
}
