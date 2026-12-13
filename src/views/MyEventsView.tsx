import { Link } from 'react-router-dom';
import { formatDate } from '../lib/results';
import { useStore } from '../store/useStore';

export default function MyEventsView() {
  const userId = useStore((s) => s.currentUserId);
  const events = useStore((s) => s.events).filter((e) => e.organizerId === userId);
  const registrations = useStore((s) => s.registrations);

  return (
    <div className="page">
      <div className="page-head">
        <h1>My events</h1>
        <Link to="/events/new" className="btn">New event</Link>
      </div>
      {events.length === 0 ? (
        <p className="muted">You have not organized any events yet.</p>
      ) : (
        <div className="stack">
          {events.map((e) => (
            <article key={e.id} className="card event-card">
              <div>
                <h2><Link to={`/events/${e.id}`}>{e.name}</Link></h2>
                <p className="muted">{formatDate(e.date)} &middot; {e.location} &middot; {registrations.filter((r) => r.eventId === e.id).length} registered</p>
              </div>
              <div className="badges">
                <Link to={`/events/${e.id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                <Link to={`/events/${e.id}`} className="btn btn-sm">Results</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
