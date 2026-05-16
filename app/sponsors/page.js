import Link from 'next/link';
import { getEvents } from '../lib/data';
import SponsorScroll from '../components/SponsorScroll';

export const metadata = {
  title: 'Sponsors & Partnerships - Baller Girls · WeBall',
  description:
    'Title, Associate, Activity and Stall partnerships. Not ads - experiences.',
};

export const revalidate = 30;

const TIERS = [
  {
    name: 'Title Partner',
    price: '₹3–5 Lakhs',
    note: 'Maximum visibility · maximum content · maximum recall',
    deliver: [
      'Event named as “WeBall presented by [Brand]”',
      'Collaboration reel with Baller Girls account',
      'Prime stall placement (high-footfall zone)',
      'Brand integration across pre-event hype + match-day',
      'Logo on main standee, entry gate, posters',
    ],
  },
  {
    name: 'Associate Partner',
    price: '₹1–2 Lakhs',
    note: 'Strong visibility & meaningful content',
    deliver: [
      'Collaboration reel with Baller Girls account',
      'Brand tag & mention in 5–6 event-day stories',
      'Dedicated stall space (high-footfall zone)',
      'Logo on sponsor standee, shared posters',
      'Product sampling / interaction opportunity',
    ],
  },
  {
    name: 'Activity / Experience',
    price: '₹50–75K',
    note: 'Engagement-focused & youth-heavy',
    deliver: [
      'Branding at a dedicated activity zone',
      'Audience engagement games / trials',
      'Featured in 4–5 activity-focused stories',
      'Creator appearance at activity zone',
    ],
  },
  {
    name: 'Stall Partner',
    price: '₹30–40K',
    note: 'High footfall & social visibility',
    deliver: [
      'Dedicated stall space',
      'Logo placement at stall',
      'Brand tag in 2–3 stall-visit stories',
      'Direct audience interaction & sampling',
    ],
  },
];

export default async function SponsorsPage() {
  const events = await getEvents();
  const featured =
    events.find((e) => e.status === 'live') ||
    events.find((e) => e.status === 'upcoming') ||
    events[0];

  return (
    <div className="page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <span className="eyebrow">Partnerships</span>
          <h1 className="page-hero__title" style={{ marginTop: 10 }}>
            Not ads -<br />
            <span className="pink">experiences</span>
          </h1>
          <p className="section-lead" style={{ marginTop: 20, maxWidth: '52ch' }}>
            Partnering with WeBall offers direct access to a Gen-Z sports &amp;
            lifestyle audience, high on-ground visibility in a festival
            setting, and creator-led authentic digital content.
          </p>
        </div>
      </header>

      <section className="section section--dark">
        <div className="section__inner">
          <div className="stats">
            {[
              ['50M+', 'Combined creator reach'],
              ['25M+', 'Monthly views'],
              ['2M+', 'Views · first football edition'],
              ['100%', 'Real execution proof'],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="stat__num">{n}</div>
                <div className="stat__label">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint" style={{ overflow: 'hidden' }}>
        <div className="section__inner">
          <div className="section-head" style={{ marginBottom: 36 }}>
            <h2 className="section-title">
              Previously<span className="script">associated</span>
            </h2>
            <p className="section-lead">
              Brands that have backed Baller Girls &amp; WeBall editions.
            </p>
          </div>
        </div>
        <SponsorScroll speed={34} />
        <SponsorScroll speed={42} reverse />
      </section>

      <section className="section">
        <div className="section__inner">
          <div className="section-head">
            <h2 className="section-title">
              Partnership<span className="script">tiers</span>
            </h2>
            <p className="section-lead">
              Designed for visibility, engagement, and storytelling.
            </p>
          </div>
          <div className="grid">
            {TIERS.map((t) => (
              <article className="card" key={t.name}>
                <h3 className="card__title">{t.name}</h3>
                <div
                  className="card__num"
                  style={{ fontSize: '1.7rem', margin: '4px 0 6px' }}
                >
                  {t.price}
                </div>
                <p className="card__body" style={{ marginBottom: 14 }}>
                  {t.note}
                </p>
                <ul>
                  {t.deliver.map((d) => (
                    <li
                      key={d}
                      style={{
                        fontSize: '0.9rem',
                        color: 'var(--ink-soft)',
                        padding: '6px 0',
                        borderBottom: '1px solid var(--line)',
                      }}
                    >
                      <span className="pink">✦ </span>
                      {d}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div
            className="card"
            style={{
              marginTop: 34,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h3 className="card__title">Let&apos;s build something</h3>
              <p className="card__body">
                Tell us about your brand and we&apos;ll send the deck for{' '}
                {featured.name}.
              </p>
            </div>
            <a
              href="mailto:hello@ballergirls.in?subject=WeBall%20Partnership"
              className="btn btn--pink"
            >
              Request the deck
            </a>
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="section__inner" style={{ textAlign: 'center' }}>
          <h2 className="section-title">
            Featured at<span className="script">{featured.name}</span>
          </h2>
          <Link
            href={`/events/${featured.slug}/sponsors`}
            className="btn"
            style={{ marginTop: 28 }}
          >
            See {featured.name} partners
          </Link>
        </div>
      </section>
    </div>
  );
}
