import { getEvent } from '../../../lib/data';
import RegistrationForm from '../../../components/RegistrationForm';

export default async function Register({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return null;

  return (
    <section className="section">
      <div className="section__inner">
        <div className="section-head" style={{ marginBottom: 36 }}>
          <h2 className="section-title">
            Register your<span className="script">team</span>
          </h2>
          <p className="section-lead">
            {event.name} · {event.dateLabel} · {event.venue}. Spots are
            limited - lock your team in.
          </p>
        </div>
        <RegistrationForm event={event} />
      </div>
    </section>
  );
}
