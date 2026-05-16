import Link from 'next/link';
import HeroSection from './components/HeroSection';
import EventCard from './components/EventCard';
import SponsorScroll from './components/SponsorScroll';
import { getEvents } from './lib/data';

export const revalidate = 30;

export default async function Home() {
  const events = await getEvents();
  const featured =
    events.find((e) => e.status === 'live') ||
    events.find((e) => e.status === 'upcoming') ||
    events[0];
  const showcase = events.slice(0, 3);

  return (
    <main>
      <HeroSection />

      {/* Marquee */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {Array.from({ length: 2 }).flatMap((_, i) =>
            [
              'Baller Girls',
              'WeBall',
              'Where Sport Becomes Lifestyle',
              'Live · Music · Community',
            ].map((txt, j) => <span key={`${i}-${j}`}>{txt}</span>)
          )}
        </div>
      </div>

      {/* What is Baller Girls */}
      <section className="section" id="what">
        <div className="section__inner">
          <span className="eyebrow">What is Baller Girls</span>
          <h2
            className="section-title"
            style={{ marginTop: 18, maxWidth: '24ch' }}
          >
            India&apos;s first <span className="pink">women-led</span>,
            creator-driven sports movement.
          </h2>
          <p className="section-lead" style={{ marginTop: 26 }}>
            Baller Girls turns competitive sport into a lifestyle-first,
            festival-like experience. Through WeBall, we blend live sport,
            music, creators, food and community - turning tournaments into
            cultural moments experienced both on-ground and online.
          </p>
        </div>
      </section>

      {/* What makes WeBall different */}
      <section className="section section--tint" id="different">
        <div className="section__inner">
          <div className="section-head">
            <h2 className="section-title">
              What makes it<span className="script">different</span>
            </h2>
            <p className="section-lead">
              Sport designed to be watched, shared, and experienced. Each
              edition combines:
            </p>
          </div>
          <div className="grid">
            {[
              ['01', 'Competitive sport', 'Real tournament football with men’s & women’s teams and serious stakes.'],
              ['02', 'Matchday energy', 'Music, crowd movement and the atmosphere of a sports festival.'],
              ['03', 'Food & lifestyle', 'Curated food stalls and brand pop-ups across the venue.'],
              ['04', 'Creator matches', 'Exhibition games featuring creators & influencers, streamed live.'],
              ['05', 'Community-first', 'Gen-Z-led, inclusive, high-energy. Equal focus on players & spectators.'],
            ].map(([n, t, b]) => (
              <article className="card" key={n}>
                <div className="card__num">{n}</div>
                <h3 className="card__title">{t}</h3>
                <p className="card__body">{b}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Proof / stats */}
      <section className="section section--dark" id="proof">
        <div className="section__inner">
          <div className="section-head">
            <h2 className="section-title">
              Real execution<span className="script">at scale</span>
            </h2>
            <p className="section-lead">
              A recurring, multi-sport IP with proven reach across on-ground
              attendance and creator-led live streams.
            </p>
          </div>
          <div className="stats">
            {[
              ['2M+', 'Views · first football edition'],
              ['25M+', 'Monthly views across platforms'],
              ['50M+', 'Combined creator reach'],
              ['₹65K', 'Goa Cup prize pool'],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="stat__num">{n}</div>
                <div className="stat__label">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="section" id="events">
        <div className="section__inner">
          <div className="section-head">
            <h2 className="section-title">
              The<span className="script">editions</span>
            </h2>
            <Link href="/events" className="btn btn--ghost">
              All events
            </Link>
          </div>
          <div className="event-grid">
            {showcase.map((e) => (
              <EventCard key={e.slug} event={e} />
            ))}
          </div>
        </div>
      </section>

      {/* Founders */}
      <section className="section section--tint" id="founders">
        <div className="section__inner">
          <div className="founders">
            <div className="founders__photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/founders.jpg"
                alt="Shubhisha Sharma and Aanchal Badola, founders of Baller Girls"
                loading="lazy"
              />
            </div>
            <div>
              <span className="eyebrow">The founders</span>
              <h2 className="section-title" style={{ marginTop: 16 }}>
                <span
                  className="script"
                  style={{ fontSize: '1em', color: 'var(--ink)' }}
                >
                  Baller Girls
                </span>
              </h2>
              <p className="section-lead" style={{ marginTop: 24 }}>
                Two young creators bringing together sport, lifestyle and
                community through football and beyond. Their combined presence
                bridges on-ground credibility with digital reach.
              </p>
              <p
                className="script"
                style={{
                  fontSize: '2.2rem',
                  marginTop: 18,
                  color: 'var(--pink-deep)',
                }}
              >
                Shubhisha Sharma &amp; Aanchal Badola
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sponsor wall */}
      <section
        className="section"
        id="sponsors-strip"
        style={{ overflow: 'hidden' }}
      >
        <div className="section__inner">
          <div className="section-head" style={{ marginBottom: 34 }}>
            <span className="eyebrow">Backed by</span>
          </div>
        </div>
        <SponsorScroll speed={34} />
        <SponsorScroll speed={44} reverse />
      </section>

      {/* Partner CTA */}
      <section className="section section--dark" id="partner-cta">
        <div className="section__inner">
          <div className="section-head">
            <h2 className="section-title">
              Partner with<span className="script">WeBall</span>
            </h2>
            <p className="section-lead">
              Not ads - experiences. Direct access to a Gen-Z sports &amp;
              lifestyle audience in a festival setting.
            </p>
          </div>
          <div className="grid" style={{ marginBottom: 44 }}>
            {[
              ['Title Partner', '₹3–5 LAKHS', 'Maximum visibility, content & recall'],
              ['Associate Partner', '₹1–2 LAKHS', 'Strong visibility & meaningful content'],
              ['Activity / Experience', '₹50–75K', 'Engagement-focused, youth-heavy'],
              ['Stall Partner', '₹30–40K', 'High footfall & social visibility'],
            ].map(([t, p, b]) => (
              <article className="card" key={t} style={{ background: 'rgba(255,255,255,0.05)' }}>
                <h3 className="card__title" style={{ color: 'var(--bg)' }}>{t}</h3>
                <div className="card__num" style={{ fontSize: '1.6rem' }}>{p}</div>
                <p className="card__body" style={{ color: 'rgba(248,239,234,0.7)' }}>{b}</p>
              </article>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link href="/sponsors" className="btn btn--pink">Become a partner</Link>
            <Link href={`/events/${featured.slug}/register`} className="btn">
              Register a team
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
