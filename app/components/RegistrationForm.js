'use client';

import { useEffect, useState } from 'react';

const REFERRALS = [
  'Instagram',
  'A friend / teammate',
  'A creator I follow',
  'WeBall website',
  'Other',
];

export default function RegistrationForm({ event }) {
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [error, setError] = useState('');
  const [category, setCategory] = useState("Men's");
  const [teamName, setTeamName] = useState('');
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('');

  // Prefill the team from a shared invite link (?team=...). Deferred a
  // frame so it reads as an external sync (and avoids a hydration diff).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('team');
      if (t) setTeamName(t);
      setOrigin(window.location.origin + window.location.pathname);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const inviteLink =
    origin +
    (teamName.trim() ? `?team=${encodeURIComponent(teamName.trim())}` : '');

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const fee =
    category === "Women's" ? event.entryFees.womens : event.entryFees.mens;

  async function onSubmit(e) {
    e.preventDefault();
    setStatus('sending');
    setError('');
    const fd = new FormData(e.currentTarget);
    const payload = {
      eventSlug: event.slug,
      teamName: fd.get('teamName'),
      category: fd.get('category'),
      captainName: fd.get('captainName'),
      captainPhone: fd.get('captainPhone'),
      captainEmail: fd.get('captainEmail'),
      city: fd.get('city'),
      playerCount: fd.get('playerCount'),
      players: fd.get('players'),
      instagram: fd.get('instagram'),
      referral: fd.get('referral'),
    };

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        setStatus('error');
        return;
      }
      setStatus('done');
    } catch {
      setError('Network error. Please try again.');
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div className="form-wrap">
        <div className="form-success">
          <h3>You&apos;re in! ⚽</h3>
          <p style={{ marginTop: 12, color: 'var(--ink-soft)' }}>
            Your team registration for <b>{event.name}</b> has been received.
            We&apos;ll reach out on the captain&apos;s email &amp; phone with
            payment and confirmation details.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="form-wrap">
      <form onSubmit={onSubmit} noValidate>
        <div className="field">
          <label>
            Team name <span className="req">*</span>
          </label>
          <input
            name="teamName"
            required
            placeholder="e.g. Panjim Phoenix"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
          />
        </div>

        <div className="invite">
          <div className="invite__head">
            <strong>Share with your team</strong>
            <span>
              Send this link to your players so everyone registers under the
              same team{teamName.trim() ? '' : ' (add a team name first)'}.
            </span>
          </div>
          <div className="invite__row">
            <input readOnly value={inviteLink} onFocus={(e) => e.target.select()} />
            <button
              type="button"
              className="btn btn--pink"
              onClick={copyInvite}
              style={{ whiteSpace: 'nowrap' }}
            >
              {copied ? 'Copied ✓' : 'Copy link'}
            </button>
          </div>
        </div>

        <div className="field">
          <label>
            Category <span className="req">*</span>
          </label>
          <div className="radio-row">
            {["Men's", "Women's"].map((c) => (
              <label className="radio-chip" key={c}>
                <input
                  type="radio"
                  name="category"
                  value={c}
                  checked={category === c}
                  onChange={() => setCategory(c)}
                />
                {c} ·{' '}
                {c === "Women's" ? event.entryFees.womens : event.entryFees.mens}
              </label>
            ))}
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>
              Captain&apos;s full name <span className="req">*</span>
            </label>
            <input name="captainName" required placeholder="Full name" />
          </div>
          <div className="field">
            <label>
              City <span className="req">*</span>
            </label>
            <input name="city" required placeholder="City" />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>
              Captain&apos;s phone <span className="req">*</span>
            </label>
            <input
              name="captainPhone"
              type="tel"
              required
              placeholder="+91 ..."
            />
          </div>
          <div className="field">
            <label>
              Captain&apos;s email <span className="req">*</span>
            </label>
            <input
              name="captainEmail"
              type="email"
              required
              placeholder="you@email.com"
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Number of players</label>
            <select name="playerCount" defaultValue="7">
              {[5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                <option key={n} value={n}>
                  {n} players
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Instagram handle</label>
            <input name="instagram" placeholder="@yourteam" />
          </div>
        </div>

        <div className="field">
          <label>Player names</label>
          <textarea
            name="players"
            placeholder="One player per line (you can finalise the roster later)"
          />
        </div>

        <div className="field">
          <label>How did you hear about us?</label>
          <select name="referral" defaultValue="Instagram">
            {REFERRALS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>

        <label
          className="radio-chip"
          style={{ minWidth: 'unset', marginBottom: 22 }}
        >
          <input type="checkbox" required />I agree to the tournament rules
          &amp; code of conduct.
        </label>

        {status === 'error' && (
          <p
            style={{
              color: 'var(--pink-deep)',
              fontWeight: 600,
              marginBottom: 16,
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn--pink"
          style={{ width: '100%', justifyContent: 'center' }}
          disabled={status === 'sending'}
        >
          {status === 'sending'
            ? 'Submitting…'
            : `Register team · ${fee} entry`}
        </button>

        <p className="form-note">
          By registering you&apos;ll be contacted with payment &amp;
          confirmation details. Entry fee: Men&apos;s {event.entryFees.mens} ·
          Women&apos;s {event.entryFees.womens}.
        </p>
      </form>
    </div>
  );
}
