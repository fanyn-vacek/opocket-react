import { useMemo, useState } from 'react';
import EventCard from '../components/EventCard';
import { isPast, todayISO } from '../lib/results';
import { useStore } from '../store/useStore';

type Filter = 'upcoming' | 'past' | 'all';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'all', label: 'All' },
];

export default function FeedView() {
  const events = useStore((s) => s.events);
  const categories = useStore((s) => s.categories);
  const registrations = useStore((s) => s.registrations);
  const userId = useStore((s) => s.currentUserId);
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const today = todayISO();
    const q = query.trim().toLowerCase();
    return events
      .filter((e) => filter === 'all' || (filter === 'past') === isPast(e.date, today))
      .filter((e) => `${e.name} ${e.location}`.toLowerCase().includes(q))
      .sort((a, b) => (filter === 'upcoming' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
  }, [events, filter, query]);

  const registeredIds = useMemo(
    () => new Set(registrations.filter((r) => r.userId === userId).map((r) => r.eventId)),
    [registrations, userId],
  );

  return (
    <div className="page">
      <h1>Races</h1>
      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Filter races">
          {FILTERS.map((f) => (
            <button key={f.id} className={`tab ${filter === f.id ? 'active' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <input type="search" placeholder="Search by name or place" aria-label="Search races" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {visible.length === 0 ? (
        <p className="muted">No races match your filter.</p>
      ) : (
        <div className="stack">
          {visible.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              categoryCount={categories.filter((c) => c.eventId === e.id).length}
              registered={registeredIds.has(e.id)}
              past={isPast(e.date)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
