import EventCard from '../components/EventCard';
import { getEvents } from '../lib/data';

export const metadata = {
  title: 'Events - Baller Girls · WeBall',
  description: 'Every WeBall edition - football, pickleball and more.',
};

export const revalidate = 30;

function EventGroup({ title, list }) {
  if (list.length === 0) return null;
  return (
    <div style={{ marginBottom: 56 }}>
      <h2
        className="section-title"
        style={{ fontSize: 'clamp(1.6rem,3.5vw,2.6rem)', marginBottom: 24 }}
      >
        {title}
      </h2>
      <div className="event-grid">
        {list.map((e) => (
          <EventCard key={e.slug} event={e} />
        ))}
      </div>
    </div>
  );
}

export default async function EventsPage() {
  const events = await getEvents();
  const live = events.filter((e) => e.status === 'live');
  const upcoming = events.filter((e) => e.status === 'upcoming');
  const past = events.filter((e) => e.status === 'past');

  return (
    <div className="page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <span className="eyebrow">WeBall Series</span>
          <h1 className="page-hero__title" style={{ marginTop: 10 }}>
            Events
          </h1>
          <p className="section-lead" style={{ marginTop: 20 }}>
            A recurring, multi-sport platform. Each edition introduces a new
            sport while keeping the same WeBall experience.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="section__inner">
          <EventGroup title="Live now" list={live} />
          <EventGroup title="Upcoming" list={upcoming} />
          <EventGroup title="Past editions" list={past} />
        </div>
      </section>
    </div>
  );
}
