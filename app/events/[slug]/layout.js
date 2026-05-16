import { notFound } from 'next/navigation';
import { getEvent, eventSlugs } from '../../lib/data';
import EventSubnav from '../../components/EventSubnav';

export function generateStaticParams() {
  return eventSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = true;
export const revalidate = 30;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: 'Event not found - Baller Girls' };
  return {
    title: `${event.name} - ${event.sport} · Baller Girls`,
    description: event.tagline,
  };
}

export default async function EventLayout({ children, params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const statusLabel =
    event.status === 'live'
      ? 'Live now'
      : event.status === 'upcoming'
      ? 'Upcoming'
      : 'Past edition';

  return (
    <div className="page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <span className="tag">{statusLabel}</span>
          <span className="eyebrow" style={{ display: 'block', marginTop: 18 }}>
            WeBall · {event.sport} · {event.edition}
          </span>
          <h1 className="page-hero__title" style={{ marginTop: 10 }}>
            {event.name}
          </h1>
          <div className="page-hero__meta">
            <span>📍 <b>{event.venue}</b></span>
            <span>📅 <b>{event.dateLabel}</b></span>
            <span>⏰ <b>{event.time}</b></span>
            <span>🏆 <b>{event.prizePool}</b> prize pool</span>
          </div>
        </div>
      </header>

      <EventSubnav slug={slug} />

      {children}
    </div>
  );
}
