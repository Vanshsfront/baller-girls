'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const TIERS = [
  'Title Partner',
  'Associate Partner',
  'Activity Partner',
  'Stall Partner',
];
const STATUSES = ['upcoming', 'live', 'past'];

const j = (v) => JSON.stringify(v ?? null, null, 2);

export default function EventEditor({ initial, mode }) {
  const router = useRouter();
  const e = initial || {};
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const [f, setF] = useState({
    slug: e.slug || '',
    name: e.name || '',
    sport: e.sport || 'Football',
    edition: e.edition || '',
    status: e.status || 'upcoming',
    city: e.city || '',
    venue: e.venue || '',
    date: e.date || '',
    dateLabel: e.dateLabel || '',
    time: e.time || '',
    prizePool: e.prizePool || '',
    feeMens: e.entryFees?.mens || '',
    feeWomens: e.entryFees?.womens || '',
    tagline: e.tagline || '',
    about: (e.about || []).join('\n'),
    highlights: (e.highlights || []).join('\n'),
  });
  const [sponsors, setSponsors] = useState(
    e.sponsors?.length ? e.sponsors : [{ name: '', tier: 'Title Partner' }]
  );
  const [liveMatch, setLiveMatch] = useState(j(e.liveMatch ?? null));
  const [fixtures, setFixtures] = useState(j(e.fixtures ?? []));
  const [schedule, setSchedule] = useState(j(e.schedule ?? []));

  const set = (k) => (ev) => setF((p) => ({ ...p, [k]: ev.target.value }));

  async function onSubmit(ev) {
    ev.preventDefault();
    setStatus('saving');
    setError('');

    let parsedLive, parsedFix, parsedSch;
    try {
      parsedLive = liveMatch.trim() ? JSON.parse(liveMatch) : null;
      parsedFix = fixtures.trim() ? JSON.parse(fixtures) : [];
      parsedSch = schedule.trim() ? JSON.parse(schedule) : [];
    } catch (err) {
      setError('Live match / fixtures / schedule must be valid JSON. ' + err.message);
      setStatus('idle');
      return;
    }

    const row = {
      slug: f.slug.trim(),
      name: f.name.trim(),
      sport: f.sport,
      edition: f.edition,
      status: f.status,
      city: f.city,
      venue: f.venue,
      date: f.date || null,
      dateLabel: f.dateLabel,
      time: f.time,
      prizePool: f.prizePool,
      entryFees: { mens: f.feeMens, womens: f.feeWomens },
      tagline: f.tagline,
      about: f.about.split('\n').map((s) => s.trim()).filter(Boolean),
      highlights: f.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
      sponsors: sponsors.filter((s) => s.name.trim()),
      liveMatch: parsedLive,
      fixtures: parsedFix,
      schedule: parsedSch,
    };

    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(row),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Save failed.');
        setStatus('idle');
        return;
      }
      router.push('/admin/events');
      router.refresh();
    } catch {
      setError('Network error.');
      setStatus('idle');
    }
  }

  return (
    <form className="form-wrap" style={{ maxWidth: 860 }} onSubmit={onSubmit}>
      <div className="field-row">
        <div className="field">
          <label>Slug <span className="req">*</span></label>
          <input
            value={f.slug}
            onChange={set('slug')}
            placeholder="goa-cup"
            required
            disabled={mode === 'edit'}
          />
        </div>
        <div className="field">
          <label>Name <span className="req">*</span></label>
          <input value={f.name} onChange={set('name')} required />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label>Sport</label>
          <input value={f.sport} onChange={set('sport')} />
        </div>
        <div className="field">
          <label>Edition</label>
          <input value={f.edition} onChange={set('edition')} placeholder="Goa Edition" />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label>Status</label>
          <select value={f.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="field">
          <label>City</label>
          <input value={f.city} onChange={set('city')} />
        </div>
      </div>

      <div className="field">
        <label>Venue</label>
        <input value={f.venue} onChange={set('venue')} />
      </div>

      <div className="field-row">
        <div className="field">
          <label>Date (YYYY-MM-DD)</label>
          <input type="date" value={f.date || ''} onChange={set('date')} />
        </div>
        <div className="field">
          <label>Date label</label>
          <input value={f.dateLabel} onChange={set('dateLabel')} placeholder="18 May 2026 · Monday" />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label>Time</label>
          <input value={f.time} onChange={set('time')} placeholder="10:00 AM onwards" />
        </div>
        <div className="field">
          <label>Prize pool</label>
          <input value={f.prizePool} onChange={set('prizePool')} placeholder="₹65,000" />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label>Entry fee - Men&apos;s</label>
          <input value={f.feeMens} onChange={set('feeMens')} placeholder="₹3,000" />
        </div>
        <div className="field">
          <label>Entry fee - Women&apos;s</label>
          <input value={f.feeWomens} onChange={set('feeWomens')} placeholder="₹2,500" />
        </div>
      </div>

      <div className="field">
        <label>Tagline</label>
        <input value={f.tagline} onChange={set('tagline')} />
      </div>

      <div className="field">
        <label>About (one paragraph per line)</label>
        <textarea value={f.about} onChange={set('about')} rows={4} />
      </div>

      <div className="field">
        <label>Highlights (one per line)</label>
        <textarea value={f.highlights} onChange={set('highlights')} rows={4} />
      </div>

      <div className="admin-section-label">Sponsors</div>
      {sponsors.map((s, i) => (
        <div className="admin-row" key={i}>
          <input
            placeholder="Brand name"
            value={s.name}
            onChange={(ev) =>
              setSponsors((p) =>
                p.map((x, k) => (k === i ? { ...x, name: ev.target.value } : x))
              )
            }
            style={{ flex: 2 }}
          />
          <select
            value={s.tier}
            onChange={(ev) =>
              setSponsors((p) =>
                p.map((x, k) => (k === i ? { ...x, tier: ev.target.value } : x))
              )
            }
            style={{ flex: 1 }}
          >
            {TIERS.map((t) => <option key={t}>{t}</option>)}
          </select>
          <button
            type="button"
            className="btn btn--ghost"
            style={{ padding: '10px 14px' }}
            onClick={() => setSponsors((p) => p.filter((_, k) => k !== i))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn btn--ghost"
        style={{ marginTop: 6 }}
        onClick={() => setSponsors((p) => [...p, { name: '', tier: 'Title Partner' }])}
      >
        + Add sponsor
      </button>

      <div className="admin-section-label">Advanced - Live match (JSON, or null)</div>
      <div className="field">
        <textarea value={liveMatch} onChange={(e2) => setLiveMatch(e2.target.value)} rows={6} style={{ fontFamily: 'ui-monospace, monospace', fontSize: '0.85rem' }} />
      </div>
      <div className="admin-section-label">Advanced - Fixtures (JSON array)</div>
      <div className="field">
        <textarea value={fixtures} onChange={(e2) => setFixtures(e2.target.value)} rows={6} style={{ fontFamily: 'ui-monospace, monospace', fontSize: '0.85rem' }} />
      </div>
      <div className="admin-section-label">Advanced - Schedule (JSON array)</div>
      <div className="field">
        <textarea value={schedule} onChange={(e2) => setSchedule(e2.target.value)} rows={6} style={{ fontFamily: 'ui-monospace, monospace', fontSize: '0.85rem' }} />
      </div>

      {error && (
        <p style={{ color: 'var(--pink-deep)', fontWeight: 600, margin: '12px 0' }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn btn--pink"
        style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}
        disabled={status === 'saving'}
      >
        {status === 'saving' ? 'Saving…' : mode === 'edit' ? 'Update event' : 'Create event'}
      </button>
    </form>
  );
}
