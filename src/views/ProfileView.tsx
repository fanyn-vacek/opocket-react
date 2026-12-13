import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import FormField from '../components/FormField';
import { computeRank, formatDate, formatDuration, isPast } from '../lib/results';
import { profileSchema, validate } from '../lib/schemas';
import { selectCurrentUser, useStore } from '../store/useStore';

export default function ProfileView() {
  const user = useStore(selectCurrentUser);
  const events = useStore((s) => s.events);
  const categories = useStore((s) => s.categories);
  const registrations = useStore((s) => s.registrations);
  const updateProfile = useStore((s) => s.updateProfile);
  const unregister = useStore((s) => s.unregister);
  const [editing, setEditing] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const rows = useMemo(() => {
    const mine = registrations.filter((r) => r.userId === user?.id);
    return mine
      .map((r) => ({
        reg: r,
        event: events.find((e) => e.id === r.eventId)!,
        category: categories.find((c) => c.id === r.categoryId),
        rank: computeRank(r, registrations),
      }))
      .filter((x) => x.event);
  }, [registrations, events, categories, user?.id]);

  if (!user) return null;

  const upcoming = rows.filter((x) => !isPast(x.event.date)).sort((a, b) => a.event.date.localeCompare(b.event.date));
  const past = rows.filter((x) => isPast(x.event.date)).sort((a, b) => b.event.date.localeCompare(a.event.date));
  const shownPast = showAll ? past : past.slice(0, 3);

  async function onSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = validate(profileSchema, Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.ok) return setErrors(parsed.errors);
    setErrors({});
    await updateProfile(parsed.data);
    setEditing(false);
  }

  return (
    <div className="page">
      <h1>{user.firstName} {user.lastName}</h1>

      <div className="card">
        {editing ? (
          <form onSubmit={onSave} noValidate>
            <FormField label="First name" name="firstName" defaultValue={user.firstName} error={errors.firstName} />
            <FormField label="Last name" name="lastName" defaultValue={user.lastName} error={errors.lastName} />
            <FormField label="E-mail" name="email" type="email" defaultValue={user.email} error={errors.email} />
            <button type="submit" className="btn">Save changes</button>{' '}
            <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button>
          </form>
        ) : (
          <>
            <p>@{user.username} &middot; {user.email}</p>
            <p className="muted">{past.length} races completed</p>
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Edit profile</button>
          </>
        )}
      </div>

      <div className="card">
        <h2>Upcoming races</h2>
        {upcoming.length === 0 ? (
          <p className="muted">Nothing planned. <Link to="/feed">Find a race</Link></p>
        ) : (
          <ul className="plain-list">
            {upcoming.map(({ reg, event, category }) => (
              <li key={reg.id} className="category-item">
                <span><Link to={`/events/${event.id}`}>{event.name}</Link> &middot; {formatDate(event.date)} &middot; {category?.name}</span>
                <button className="btn btn-danger btn-sm" onClick={() => unregister(reg.id)}>Cancel</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2>Race history</h2>
        {past.length === 0 ? (
          <p className="muted">No finished races yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Race</th><th>Category</th><th>Result</th><th>Rank</th></tr></thead>
              <tbody>
                {shownPast.map(({ reg, event, category, rank }) => (
                  <tr key={reg.id}>
                    <td>{formatDate(event.date)}</td>
                    <td><Link to={`/events/${event.id}`}>{event.name}</Link></td>
                    <td>{category?.name}</td>
                    <td>{reg.status === 'OK' ? formatDuration(reg.durationInSeconds) : reg.status ?? '–'}</td>
                    <td>{rank > 0 ? rank : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {past.length > 3 && (
          <button className="btn btn-outline btn-sm" onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Show last 3' : `Show all ${past.length}`}
          </button>
        )}
      </div>
    </div>
  );
}
