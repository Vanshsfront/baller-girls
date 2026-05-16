/* Renders the output of buildBracket(): group cards + a mirrored
   knockout tree (left side flows right, right side flows left,
   meeting at a centered Final). Auto-scales to the field size. */

function Slot({ name }) {
  const tbd = name === 'TBD' || /^W\d/.test(name);
  return (
    <span className={`kb__team ${tbd ? 'kb__team--tbd' : ''}`}>{name}</span>
  );
}

function Match({ m }) {
  return (
    <div className="kb__match">
      <Slot name={m.home} />
      <span className="kb__vs">v</span>
      <Slot name={m.away} />
    </div>
  );
}

function Column({ matches, side }) {
  return (
    <div className={`kb__round kb__round--${side}`}>
      {matches.map((m, i) => (
        <Match key={i} m={m} />
      ))}
    </div>
  );
}

export default function Bracket({ data }) {
  if (!data?.ready) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 50 }}>
        <h3 className="card__title">Bracket opens with registrations</h3>
        <p className="card__body" style={{ marginTop: 8 }}>
          As teams register, the group draw and knockout tree generate
          automatically. {data?.teamCount ? `${data.teamCount} team(s) so far.` : ''}
        </p>
      </div>
    );
  }

  const { groups, rounds } = data;
  const finalRound = rounds[rounds.length - 1];
  const knockout = rounds.slice(0, -1); // everything before the Final

  // Split each pre-final round down the middle for the mirrored layout.
  const leftCols = knockout.map((r) => r.matches.slice(0, Math.ceil(r.matches.length / 2)));
  const rightCols = knockout.map((r) => r.matches.slice(Math.ceil(r.matches.length / 2)));

  return (
    <div className="bracket">
      {/* ---- Group stage ---- */}
      <div className="bracket__groups">
        {groups.map((g) => (
          <div className="group-card" key={g.name}>
            <div className="group-card__head">Group {g.name}</div>
            <ul>
              {g.teams.map((t, i) => (
                <li key={i} className={t === 'TBD' ? 'is-tbd' : ''}>
                  <span className="group-card__seed">{g.name}{i + 1}</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ---- Knockout (mirrored, Final in the centre) ---- */}
      <div className="kb__label">Knockout</div>
      <div className="kb">
        {leftCols.map((matches, i) => (
          <Column key={`l${i}`} matches={matches} side="left" />
        ))}

        <div className="kb__round kb__round--final">
          <div className="kb__finalwrap">
            <div className="kb__crown">Final</div>
            <Match m={finalRound.matches[0]} />
          </div>
        </div>

        {rightCols
          .map((matches, i) => ({ matches, i }))
          .reverse()
          .map(({ matches, i }) => (
            <Column key={`r${i}`} matches={matches} side="right" />
          ))}
      </div>

      <p className="kb__note">
        Slots like <b>A1</b> / <b>B2</b> fill in from group standings.
        Knockout pairings update automatically as results come in.
      </p>
    </div>
  );
}
