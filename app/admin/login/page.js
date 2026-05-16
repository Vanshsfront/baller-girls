'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Login failed.');
        setBusy(false);
        return;
      }
      router.push(params.get('from') || '/admin');
      router.refresh();
    } catch {
      setError('Network error.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="footer__brand-script" style={{ color: 'var(--ink)' }}>
        Baller Girls
      </div>
      <p className="eyebrow" style={{ display: 'block', margin: '6px 0 26px' }}>
        Admin panel
      </p>
      <div className="field">
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          required
        />
      </div>
      {error && (
        <p style={{ color: 'var(--pink-deep)', fontWeight: 600, marginBottom: 14 }}>
          {error}
        </p>
      )}
      <button
        className="btn btn--pink"
        style={{ width: '100%', justifyContent: 'center' }}
        disabled={busy}
      >
        {busy ? 'Signing in…' : 'Enter'}
      </button>
    </form>
  );
}

export default function AdminLogin() {
  return (
    <div className="admin-login">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
