import { getEvent } from '../../../lib/data';
import { supabaseAdmin, isMissingTable } from '../../../lib/supabase-admin';
import { buildSchedule, resolveTeams } from '../../../lib/bracket';
import ScheduleView from '../../../components/ScheduleView';

// Distinct registered team names for this event (server-only, service role).
async function registeredTeams(slug) {
  if (!supabaseAdmin) return [];
  try {
    const { data, error } = await supabaseAdmin
      .from('registrations')
      .select('team_name')
      .eq('event_slug', slug);
    if (error) {
      if (!isMissingTable(error)) console.error('registrations read', error.message);
      return [];
    }
    return [...new Set((data || []).map((r) => r.team_name).filter(Boolean))];
  } catch {
    return [];
  }
}

export default async function Fixtures({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return null;

  const regTeams = await registeredTeams(slug);
  const teams = resolveTeams({ registrationTeams: regTeams, event });
  const schedule = buildSchedule(teams);

  const results = (event.fixtures ?? []).filter((f) => f.scoreA != null);

  return (
    <section className="section">
      <div className="section__inner">
        <div className="section-head">
          <h2 className="section-title">
            Match<span className="script">schedule</span>
          </h2>
          <p className="section-lead">
            Auto-generated{' '}
            {regTeams.length >= 2
              ? `from ${regTeams.length} registered teams`
              : 'from the current field'}{' '}
            - group fixtures through to the final.
          </p>
        </div>

        {results.length > 0 && (
          <>
            <div className="sched__section-label">Latest results</div>
            <div className="sched__block" style={{ marginBottom: 40 }}>
              {results.map((f, i) => (
                <div className="sched__row" key={i}>
                  <span className="sched__time">{f.time}</span>
                  <div className="sched__teams">
                    <span>{f.teamA}</span>
                    <b
                      style={{
                        color: 'var(--pink-deep)',
                        background: 'var(--pink-tint)',
                        borderRadius: 8,
                        padding: '2px 10px',
                      }}
                    >
                      {f.scoreA} - {f.scoreB}
                    </b>
                    <span>{f.teamB}</span>
                  </div>
                  <span className="sched__meta">{f.stage}</span>
                </div>
              ))}
            </div>
          </>
        )}

        <ScheduleView data={schedule} />
      </div>
    </section>
  );
}
