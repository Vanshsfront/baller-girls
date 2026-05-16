import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="page">
      <header
        className="page-hero"
        style={{ minHeight: '70vh', display: 'flex', alignItems: 'center' }}
      >
        <div className="page-hero__inner">
          <span className="eyebrow">404</span>
          <h1 className="page-hero__title" style={{ marginTop: 10 }}>
            Off<span className="pink">target</span>
          </h1>
          <p className="section-lead" style={{ marginTop: 20 }}>
            That page took a shot and missed. Let&apos;s get you back on the
            pitch.
          </p>
          <div style={{ display: 'flex', gap: 14, marginTop: 28, flexWrap: 'wrap' }}>
            <Link href="/" className="btn btn--pink">
              Home
            </Link>
            <Link href="/events" className="btn btn--ghost">
              Events
            </Link>
          </div>
        </div>
      </header>
    </div>
  );
}
