import Link from 'next/link';
import { getEvent, getEvents } from '../../../lib/data';
import LiveStream from '../../../components/LiveStream';

const DEFAULT_STREAM = 'jfKfPfyJRdk';

export default async function LiveMatch({ params }) {
  const { slug } = await params;
  const [event, all] = await Promise.all([getEvent(slug), getEvents()]);
  if (!event) return null;
  const m = event.liveMatch;
  const ongoing = all.filter((e) => e.status === 'live');

  return (
    <section className="section">
      <div className="section__inner">
        <div className="section-head" style={{ marginBottom: 28 }}>
          <h2 className="section-title">
            Live<span className="script">match</span>
          </h2>
          {m && (
            <span className="live-badge">
              {m.status} · {m.stage}
            </span>
          )}
        </div>

        {/* Ongoing events switcher */}
        {ongoing.length > 0 && (
          <div className="live-events">
            {ongoing.map((e) => (
              <Link
                key={e.slug}
                href={`/events/${e.slug}/live`}
                className={`live-events__chip ${
                  e.slug === slug ? 'is-active' : ''
                }`}
              >
                <i /> {e.name}
              </Link>
            ))}
          </div>
        )}

        {/* Broadcast feed */}
        <LiveStream
          id={event.liveStreamId || DEFAULT_STREAM}
          match={m}
          eventName={event.name}
        />

        {m ? (
          <>
            <div
              className="live-score"
              style={{ marginTop: 26 }}
            >
              <div className="live-team">
                <div className="live-team__name">{m.teamA}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div className="live-score__num">
                  {m.scoreA} - {m.scoreB}
                </div>
                <div className="stat__label" style={{ color: 'var(--pink)' }}>
                  {m.minute}&apos; played
                </div>
              </div>
              <div className="live-team">
                <div className="live-team__name">{m.teamB}</div>
              </div>
            </div>

            <h3 className="card__title" style={{ margin: '40px 0 8px' }}>
              Match feed
            </h3>
            <div>
              {m.feed.map((f, i) => (
                <div className="feed-item" key={i}>
                  <span className="feed-item__min">{f.min}</span>
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
            <p className="form-note" style={{ marginTop: 24 }}>
              Streaming live on YouTube &amp; Twitch · scores update on the day.
            </p>
          </>
        ) : (
          <div
            className="card"
            style={{ textAlign: 'center', padding: 44, marginTop: 26 }}
          >
            <h3 className="card__title">No match is live right now</h3>
            <p className="card__body" style={{ marginTop: 8 }}>
              This is a {event.status} edition. Check the bracket for the full
              results.
            </p>
            <Link
              href={`/events/${slug}/fixtures`}
              className="btn btn--ghost"
              style={{ marginTop: 22 }}
            >
              View bracket
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
