'use client';

/* Faux-live embed: a YouTube stream with every bit of player chrome
   hidden (no controls, no title, no branding) and an interaction
   blocker on top, so it reads as the event's own broadcast feed.
   `id` is a YouTube video/stream id (configurable per event). */

export default function LiveStream({ id, match, eventName }) {
  if (!id) {
    return (
      <div className="livewrap livewrap--empty">
        <div className="live-overlay__badge">OFF AIR</div>
        <p>The broadcast feed starts when the match goes live.</p>
      </div>
    );
  }

  const src =
    `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0` +
    `&modestbranding=1&playsinline=1&rel=0&loop=1&playlist=${id}` +
    `&disablekb=1&fs=0&iv_load_policy=3&showinfo=0`;

  return (
    <div className="livewrap">
      <iframe
        src={src}
        title="Live broadcast"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen={false}
        tabIndex={-1}
        aria-hidden="true"
      />
      {/* swallow every pointer/keyboard interaction so player UI never shows */}
      <div className="livewrap__block" aria-hidden="true" />

      <div className="live-overlay">
        <div className="live-overlay__top">
          <span className="live-overlay__badge">
            <i /> LIVE
          </span>
          {eventName && (
            <span className="live-overlay__event">{eventName}</span>
          )}
        </div>

        {match && (
          <div className="live-overlay__score">
            <span>{match.teamA}</span>
            <b>
              {match.scoreA} - {match.scoreB}
            </b>
            <span>{match.teamB}</span>
            {match.minute != null && <em>{match.minute}&apos;</em>}
          </div>
        )}
      </div>
    </div>
  );
}
