import Link from 'next/link';
import { getEvents } from '../lib/data';
import LiveStream from '../components/LiveStream';

export const metadata = {
  title: 'Live - Baller Girls · WeBall',
};

export const revalidate = 30;

const DEFAULT_STREAM = 'jfKfPfyJRdk';

export default async function LiveHub() {
  const events = await getEvents();
  const ongoing = events.filter((e) => e.status === 'live');
  const featured = ongoing[0];
  const upcoming = events.find((e) => e.status === 'upcoming');

  return (
    <div className="page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <span className="eyebrow">Live</span>
          <h1 className="page-hero__title" style={{ marginTop: 10 }}>
            {ongoing.length > 0 ? (
              <>
                On <span className="pink">air</span> now
              </>
            ) : (
              <>
                Nothing <span className="pink">live</span>
              </>
            )}
          </h1>
          <p className="section-lead" style={{ marginTop: 20 }}>
            {ongoing.length > 0
              ? `${ongoing.length} event${
                  ongoing.length === 1 ? '' : 's'
                } streaming right now.`
              : `No match is being played. Next up: ${
                  upcoming?.name || 'TBA'
                }.`}
          </p>
        </div>
      </header>

      <section
        className="section"
        style={{ paddingTop: 'clamp(30px,5vw,60px)' }}
      >
        <div className="section__inner">
          {ongoing.length > 0 ? (
            <>
              <div className="live-events">
                {ongoing.map((e) => (
                  <Link
                    key={e.slug}
                    href={`/events/${e.slug}/live`}
                    className="live-events__chip is-active"
                  >
                    <i /> {e.name} · {e.city}
                  </Link>
                ))}
              </div>

              <LiveStream
                id={featured.liveStreamId || DEFAULT_STREAM}
                match={featured.liveMatch}
                eventName={featured.name}
              />

              <div
                style={{
                  display: 'flex',
                  gap: 14,
                  flexWrap: 'wrap',
                  marginTop: 26,
                }}
              >
                <Link
                  href={`/events/${featured.slug}/live`}
                  className="btn btn--pink"
                >
                  Open {featured.name} live room
                </Link>
                <Link
                  href={`/events/${featured.slug}/fixtures`}
                  className="btn btn--ghost"
                >
                  View bracket
                </Link>
              </div>
            </>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 50 }}>
              <h3 className="card__title">The next broadcast is coming</h3>
              <p className="card__body" style={{ marginTop: 8 }}>
                Follow along when the next edition goes live.
              </p>
              <div
                style={{
                  display: 'flex',
                  gap: 14,
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  marginTop: 22,
                }}
              >
                {upcoming && (
                  <Link
                    href={`/events/${upcoming.slug}`}
                    className="btn btn--pink"
                  >
                    {upcoming.name}
                  </Link>
                )}
                <Link href="/events" className="btn btn--ghost">
                  All events
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
