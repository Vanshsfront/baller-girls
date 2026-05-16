import { getEvent } from '../../../lib/data';

export default async function Schedule({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return null;
  const schedule = event.schedule ?? [];

  return (
    <section className="section">
      <div className="section__inner">
        <div className="section-head">
          <h2 className="section-title">
            Day<span className="script">schedule</span>
          </h2>
          <p className="section-lead">
            From gates open to the closing set - the full matchday flow.
          </p>
        </div>

        {schedule.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 50 }}>
            <h3 className="card__title">Schedule coming soon</h3>
            <p className="card__body" style={{ marginTop: 8 }}>
              The run of show for this edition isn&apos;t published yet.
            </p>
          </div>
        ) : (
          <div className="timeline">
            {schedule.map((s, i) => (
              <div className="timeline__item" key={i}>
                <div className="timeline__time">{s.time}</div>
                <h3 className="card__title" style={{ margin: '6px 0 4px' }}>
                  {s.title}
                </h3>
                <p className="card__body">{s.note}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
