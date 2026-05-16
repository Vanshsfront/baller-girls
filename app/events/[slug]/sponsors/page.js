import Link from 'next/link';
import { getEvent } from '../../../lib/data';

const TIER_ORDER = [
  'Title Partner',
  'Associate Partner',
  'Activity Partner',
  'Stall Partner',
];

export default async function EventSponsors({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return null;
  const sponsors = event.sponsors ?? [];

  const tiers = {};
  for (const s of sponsors) {
    (tiers[s.tier] ??= []).push(s);
  }
  const orderedTiers = [
    ...TIER_ORDER.filter((t) => tiers[t]),
    ...Object.keys(tiers).filter((t) => !TIER_ORDER.includes(t)),
  ];

  return (
    <section className="section">
      <div className="section__inner">
        <div className="section-head">
          <h2 className="section-title">
            Our<span className="script">partners</span>
          </h2>
          <Link href="/sponsors" className="btn btn--ghost">
            Partnership decks
          </Link>
        </div>

        {sponsors.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 50 }}>
            <h3 className="card__title">Partners to be announced</h3>
          </div>
        ) : (
          orderedTiers.map((tier) => (
            <div className="sponsor-tier" key={tier}>
              <div className="sponsor-tier__label">{tier}</div>
              <div className="sponsor-grid">
                {tiers[tier].map((s, i) => (
                  <div className="sponsor-logo" key={i}>
                    {s.name}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        <div
          className="card"
          style={{
            marginTop: 30,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h3 className="card__title">Want your brand here?</h3>
            <p className="card__body">
              Title, Associate, Activity &amp; Stall partnerships available.
            </p>
          </div>
          <Link href="/sponsors" className="btn btn--pink">
            Become a partner
          </Link>
        </div>
      </div>
    </section>
  );
}
