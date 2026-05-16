import Link from 'next/link';

const STATUS = {
  live: { cls: 'tag--live', label: 'Live now' },
  upcoming: { cls: 'tag--soon', label: 'Upcoming' },
  past: { cls: '', label: 'Past edition' },
};

export default function EventCard({ event }) {
  const s = STATUS[event.status] ?? STATUS.upcoming;
  return (
    <Link href={`/events/${event.slug}`} className="event-card">
      <div>
        <span className={`tag ${s.cls}`}>{s.label}</span>
        <div className="event-card__sport" style={{ marginTop: 16 }}>
          {event.sport} · {event.edition}
        </div>
        <div className="event-card__name">{event.name}</div>
      </div>
      <div>
        <div className="event-card__meta">
          {event.dateLabel} · {event.city}
        </div>
        <div className="event-card__cta">View event →</div>
      </div>
    </Link>
  );
}
