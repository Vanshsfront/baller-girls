import Link from 'next/link';
import { getEvent } from '../../lib/data';

export default async function EventOverview({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return null;

  return (
    <section className="section">
      <div className="section__inner">
        <span className="eyebrow">Overview</span>
        <h2 className="section-title" style={{ marginTop: 16, maxWidth: '14ch' }}>
          {event.tagline}
        </h2>

        <div
          style={{
            marginTop: 34,
            display: 'grid',
            gap: 40,
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
            alignItems: 'start',
          }}
          className="overview-grid"
        >
          <div>
            {event.about.map((p, i) => (
              <p
                key={i}
                style={{
                  fontSize: '1.08rem',
                  color: 'var(--ink-soft)',
                  marginBottom: 18,
                }}
              >
                {p}
              </p>
            ))}

            <h3 className="card__title" style={{ marginTop: 30 }}>
              Highlights
            </h3>
            <ul style={{ marginTop: 14 }}>
              {event.highlights.map((h) => (
                <li
                  key={h}
                  style={{
                    padding: '10px 0',
                    borderBottom: '1px solid var(--line)',
                    fontWeight: 500,
                  }}
                >
                  <span className="pink" style={{ fontWeight: 800 }}>✦ </span>
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <aside className="card" style={{ position: 'sticky', top: 150 }}>
            <h3 className="card__title">Entry fees</h3>
            <div style={{ display: 'flex', gap: 24, margin: '14px 0 6px' }}>
              <div>
                <div className="stat__num" style={{ fontSize: '2.2rem' }}>
                  {event.entryFees.mens}
                </div>
                <div className="stat__label">Men&apos;s</div>
              </div>
              <div>
                <div className="stat__num" style={{ fontSize: '2.2rem' }}>
                  {event.entryFees.womens}
                </div>
                <div className="stat__label">Women&apos;s</div>
              </div>
            </div>
            <p className="card__body" style={{ margin: '16px 0 22px' }}>
              {event.venue} · {event.dateLabel}
            </p>
            <Link
              href={`/events/${slug}/register`}
              className="btn btn--pink"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Register your team
            </Link>
            <Link
              href={`/events/${slug}/fixtures`}
              className="btn btn--ghost"
              style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
            >
              See fixtures
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
