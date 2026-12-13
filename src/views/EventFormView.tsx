import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import FormField from '../components/FormField';
import { categorySchema, eventSchema, validate } from '../lib/schemas';
import { todayISO } from '../lib/results';
import { useStore } from '../store/useStore';

export default function EventFormView() {
  const { id } = useParams();
  const editing = id !== undefined;
  const eventId = Number(id);
  const userId = useStore((s) => s.currentUserId);
  const event = useStore((s) => s.events.find((e) => e.id === eventId));
  const categories = useStore((s) => s.categories).filter((c) => c.eventId === eventId);
  const saveEvent = useStore((s) => s.saveEvent);
  const addCategory = useStore((s) => s.addCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const navigate = useNavigate();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [catErrors, setCatErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState('');

  if (editing && (!event || event.organizerId !== userId)) return <Navigate to="/my-events" replace />;

  async function onSaveEvent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = validate(eventSchema, Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.ok) return setErrors(parsed.errors);
    setErrors({});
    const result = await saveEvent(parsed.data, editing ? eventId : undefined);
    if (result.error) return setStatus(result.error);
    if (editing) setStatus('Event saved.');
    else navigate(`/events/${result.id}/edit`);
  }

  async function onAddCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = validate(categorySchema, Object.fromEntries(new FormData(form)));
    if (!parsed.ok) return setCatErrors(parsed.errors);
    setCatErrors({});
    const error = await addCategory(eventId, parsed.data);
    if (error) setStatus(error);
    else form.reset();
  }

  return (
    <div className="page">
      <h1>{editing ? 'Edit event' : 'New event'}</h1>
      <form key={event?.id ?? 'new'} className="card" onSubmit={onSaveEvent} noValidate>
        <FormField label="Name" name="name" defaultValue={event?.name} error={errors.name} />
        <FormField label="Location" name="location" defaultValue={event?.location} error={errors.location} />
        <FormField label="Date" name="date" type="date" defaultValue={event?.date ?? todayISO()} error={errors.date} />
        <FormField label="Map name" name="mapName" defaultValue={event?.mapName} error={errors.mapName} />
        <button type="submit" className="btn">{editing ? 'Save changes' : 'Create event'}</button>
        {status && <p className="muted" role="status">{status}</p>}
      </form>

      {editing && (
        <div className="card">
          <h2>Categories</h2>
          {categories.length === 0 && <p className="muted">No categories yet – add the first one below.</p>}
          <ul className="plain-list">
            {categories.map((c) => (
              <li key={c.id} className="category-item">
                <span>{c.name} &middot; {c.length} km &middot; {c.climbing} m</span>
                <button className="btn btn-danger btn-sm" onClick={() => deleteCategory(c.id)}>Delete</button>
              </li>
            ))}
          </ul>
          <form onSubmit={onAddCategory} noValidate className="category-form">
            <FormField label="Category name" name="name" placeholder="e.g. H21" error={catErrors.name} />
            <FormField label="Length (km)" name="length" type="number" step="0.1" error={catErrors.length} />
            <FormField label="Climbing (m)" name="climbing" type="number" error={catErrors.climbing} />
            <button type="submit" className="btn btn-outline">Add category</button>
          </form>
        </div>
      )}
    </div>
  );
}
