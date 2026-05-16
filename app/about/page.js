import Link from 'next/link';

export const metadata = {
  title: 'About - Baller Girls · WeBall',
  description:
    "WeBall is India's first women-led, creator-driven sports festival series, presented by Baller Girls.",
};

export default function AboutPage() {
  return (
    <div className="page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <span className="eyebrow">About</span>
          <h1 className="page-hero__title" style={{ marginTop: 10 }}>
            We<span className="pink">Ball</span>
          </h1>
          <p className="section-lead" style={{ marginTop: 20, maxWidth: '52ch' }}>
            India&apos;s first women-led, creator-driven sports tournament
            series that transforms competitive sport into a lifestyle-first,
            festival-like experience.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="section__inner">
          <div className="grid">
            {[
              ['Culture', 'Built for a new generation of sports audiences - Gen-Z-led, community-first, inclusive and high-energy, with equal focus on players and spectators.'],
              ['Experience', 'Live matches as the core attraction, wrapped in music, crowd energy, food stalls, activity zones and creator-led exhibition matches.'],
              ['Scale', 'A scalable sports IP: monthly sports editions, consistent brand identity, multiple formats, expandable across cities and communities.'],
            ].map(([t, b]) => (
              <article className="card" key={t}>
                <h3 className="card__title">{t}</h3>
                <p className="card__body">{b}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="section__inner">
          <span className="eyebrow">The founders</span>
          <h2 className="section-title" style={{ marginTop: 16 }}>
            <span className="script" style={{ fontSize: '1em', color: 'var(--ink)' }}>
              Baller Girls
            </span>
          </h2>
          <p className="section-lead" style={{ marginTop: 22 }}>
            Two young creators bringing together sport, lifestyle and community
            through football and beyond. Their combined presence bridges
            on-ground credibility with digital reach - collectively generating
            25M+ monthly views across social platforms.
          </p>
          <p
            className="script"
            style={{ fontSize: '2.4rem', marginTop: 18, color: 'var(--pink-deep)' }}
          >
            Shubhisha Sharma &amp; Aanchal Badola
          </p>
        </div>
      </section>

      <section className="section section--dark">
        <div className="section__inner" style={{ textAlign: 'center' }}>
          <h2 className="section-title">
            Where sport becomes<span className="script">lifestyle</span>
          </h2>
          <div
            style={{
              display: 'flex',
              gap: 14,
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginTop: 32,
            }}
          >
            <Link href="/events" className="btn btn--pink">
              Explore events
            </Link>
            <Link href="/sponsors" className="btn">
              Partner with us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
