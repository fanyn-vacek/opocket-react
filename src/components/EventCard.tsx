import { Link } from 'react-router-dom';
import { formatDate } from '../lib/results';
import type { RaceEvent } from '../types';

interface Props {
  event: RaceEvent;
  categoryCount: number;
  registered: boolean;
  past: boolean;
}

export default function EventCard({ event, categoryCount, registered, past }: Props) {
  return (
    <article className="card event-card">
      <div>
        <h2><Link to={`/events/${event.id}`}>{event.name}</Link></h2>
        <p className="muted">{formatDate(event.date)} &middot; {event.location}</p>
        <p className="muted">Map: {event.mapName || '–'} &middot; {categoryCount} categories</p>
      </div>
      <div className="badges">
        {registered && <span className="badge">Registered</span>}
        {past && <span className="badge badge-grey">Finished</span>}
      </div>
    </article>
  );
}
