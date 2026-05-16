/* Infinite auto-scrolling sponsor strip (goatedd-style logo cloud).
   Brand names are rendered as clean typographic wordmarks rather than
   their trademarked logo artwork — drop official SVGs into
   public/sponsors/ and swap the <span> for an <img> when you have
   rights to the assets. Two duplicated tracks give a seamless loop. */

const SPONSORS = [
  'Nike',
  'Adidas',
  'Nivea',
  'ab.coffee',
  'Nivia',
  'Epigamia',
  'The Croffle Guys',
  'Mr Misu',
  'The Pune Lab',
  'KLAW',
];

function Logo({ name }) {
  return <span className="slogo">{name}</span>;
}

export default function SponsorScroll({ speed = 32, reverse = false }) {
  const row = [...SPONSORS, ...SPONSORS];
  return (
    <div className="sscroll" aria-label="Sponsors and partners">
      <div
        className={`sscroll__track ${reverse ? 'sscroll__track--rev' : ''}`}
        style={{ animationDuration: `${speed}s` }}
      >
        {row.map((s, i) => (
          <Logo key={i} name={s} />
        ))}
      </div>
      <div className="sscroll__fade sscroll__fade--l" aria-hidden="true" />
      <div className="sscroll__fade sscroll__fade--r" aria-hidden="true" />
    </div>
  );
}
