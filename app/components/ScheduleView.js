/* Renders buildSchedule(): a real fixture list — group draw, then
   matchday-by-matchday group fixtures and knockout rounds with
   kickoff times and pitches. */

function Row({ m, tag }) {
  return (
    <div className="sched__row">
      <span className="sched__time">{m.time}</span>
      <div className="sched__teams">
        <span>{m.home}</span>
        <span className="sched__v">v</span>
        <span>{m.away}</span>
      </div>
      <span className="sched__meta">
        {tag ? <b>{tag}</b> : null}
        {m.pitch}
      </span>
    </div>
  );
}

export default function ScheduleView({ data }) {
  if (!data?.ready) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 50 }}>
        <h3 className="card__title">Schedule opens with registrations</h3>
        <p className="card__body" style={{ marginTop: 8 }}>
          The full fixture list generates automatically once at least two
          teams have registered.
          {data?.teamCount ? ` ${data.teamCount} so far.` : ''}
        </p>
      </div>
    );
  }

  return (
    <div className="sched">
      {/* Group draw */}
      <div className="bracket__groups" style={{ marginBottom: 48 }}>
        {data.groups.map((g) => (
          <div className="group-card" key={g.name}>
            <div className="group-card__head">Group {g.name}</div>
            <ul>
              {g.teams.map((t, i) => (
                <li key={i} className={t === 'TBD' ? 'is-tbd' : ''}>
                  <span className="group-card__seed">
                    {g.name}
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Group stage by matchday */}
      <div className="sched__section-label">Group stage</div>
      {data.groupStage.map((md) => (
        <div className="sched__block" key={`md${md.matchday}`}>
          <div className="sched__day">Matchday {md.matchday}</div>
          {md.matches.map((m, i) => (
            <Row key={i} m={m} tag={`Grp ${m.group}`} />
          ))}
        </div>
      ))}

      {/* Knockout */}
      <div className="sched__section-label" style={{ marginTop: 40 }}>
        Knockout stage
      </div>
      {data.knockout.map((r) => (
        <div className="sched__block" key={r.name}>
          <div className="sched__day">{r.name}</div>
          {r.matches.map((m, i) => (
            <Row key={i} m={m} />
          ))}
        </div>
      ))}

      <p className="kb__note">
        Times are provisional and update automatically as teams register
        and results come in.
      </p>
    </div>
  );
}
