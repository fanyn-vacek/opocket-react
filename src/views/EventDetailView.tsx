import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import ManageResults from '../components/ManageResults';
import ResultsTable from '../components/ResultsTable';
import { formatDate, isPast } from '../lib/results';
import { useStore } from '../store/useStore';

export default function EventDetailView() {
  const eventId = Number(useParams().id);
  const events = useStore((s) => s.events);
  const allCategories = useStore((s) => s.categories);
  const allRegistrations = useStore((s) => s.registrations);
  const users = useStore((s) => s.users);
  const userId = useStore((s) => s.currentUserId);
  const join = useStore((s) => s.join);
  const unregister = useStore((s) => s.unregister);
  const [message, setMessage] = useState('');

  const event = events.find((e) => e.id === eventId);
  if (!event) {
    return (
      <div className="page"><div className="card"><h1>Event not found</h1><Link to="/feed">Back to races</Link></div></div>
    );
  }

  const categories = allCategories.filter((c) => c.eventId === eventId);
  const registrations = allRegistrations.filter((r) => r.eventId === eventId);
  const mine = registrations.find((r) => r.userId === userId);
  const past = isPast(event.date);
  const isOrganizer = userId !== null && event.organizerId === userId;
  const organizer = users.find((u) => u.id === event.organizerId);

  async function onJoin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const categoryId = Number(new FormData(e.currentTarget).get('categoryId'));
    setMessage((await join(eventId, categoryId)) ?? '');
  }

  return (
    <div className="page">
      <h1>{event.name}</h1>
      <div className="card">
        <p>{formatDate(event.date)} &middot; {event.location}</p>
        <p className="muted">Map: {event.mapName || '–'} &middot; Organizer: {organizer ? `${organizer.firstName} ${organizer.lastName}` : '–'}</p>
        {isOrganizer && <Link to={`/events/${event.id}/edit`} className="btn btn-outline btn-sm">Edit event</Link>}
      </div>

      <div className="card">
        <h2>Registration</h2>
        {userId === null ? (
          <p><Link to="/login" state={{ from: `/events/${eventId}` }}>Log in</Link> to register for this race.</p>
        ) : mine ? (
          <p>
            You are registered in category <strong>{categories.find((c) => c.id === mine.categoryId)?.name}</strong>.{' '}
            <button className="btn btn-danger btn-sm" onClick={async () => setMessage((await unregister(mine.id)) ?? '')}>Cancel registration</button>
          </p>
        ) : past ? (
          <p className="muted">Registration is closed – the race has already taken place.</p>
        ) : categories.length === 0 ? (
          <p className="muted">The organizer has not added any categories yet.</p>
        ) : (
          <form onSubmit={onJoin} className="inline-form">
            <label htmlFor="categoryId">Category</label>
            <select id="categoryId" name="categoryId">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.length} km, {c.climbing} m)</option>)}
            </select>
            <button type="submit" className="btn">Register</button>
          </form>
        )}
        {message && <p className="error" role="alert">{message}</p>}
      </div>

      <div className="card">
        <h2>Results</h2>
        <ResultsTable categories={categories} registrations={registrations} users={users} />
      </div>

      {isOrganizer && (
        <div className="card">
          <h2>Enter results</h2>
          <ManageResults registrations={registrations} categories={categories} users={users} />
        </div>
      )}
    </div>
  );
}
