import { useState } from 'react';
import { resultSchema, validate } from '../lib/schemas';
import { STATUSES, type Category, type Registration, type User } from '../types';
import { useStore } from '../store/useStore';

interface RowProps {
  reg: Registration;
  runner: string;
  category: string;
}

function ResultRow({ reg, runner, category }: RowProps) {
  const saveResult = useStore((s) => s.saveResult);
  const [status, setStatus] = useState<string>(reg.status ?? '');
  const [minutes, setMinutes] = useState(String(Math.floor((reg.durationInSeconds ?? 0) / 60)));
  const [seconds, setSeconds] = useState(String((reg.durationInSeconds ?? 0) % 60));
  const [message, setMessage] = useState('');

  async function save() {
    const parsed = validate(resultSchema, { status: status || null, minutes, seconds });
    if (!parsed.ok) return setMessage(Object.values(parsed.errors)[0]);
    const error = await saveResult(reg.id, parsed.data.status, parsed.data.minutes, parsed.data.seconds);
    setMessage(error ?? 'Saved');
  }

  return (
    <tr>
      <td>{runner}</td>
      <td>{category}</td>
      <td>
        <select aria-label={`Status of ${runner}`} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">–</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </td>
      <td className="time-inputs">
        <input aria-label={`Minutes of ${runner}`} type="number" min={0} value={minutes} disabled={status !== 'OK'} onChange={(e) => setMinutes(e.target.value)} />
        :
        <input aria-label={`Seconds of ${runner}`} type="number" min={0} max={59} value={seconds} disabled={status !== 'OK'} onChange={(e) => setSeconds(e.target.value)} />
      </td>
      <td>
        <button className="btn btn-sm" onClick={save}>Save</button>
        {message && <span className="muted"> {message}</span>}
      </td>
    </tr>
  );
}

interface Props {
  registrations: Registration[];
  categories: Category[];
  users: User[];
}

export default function ManageResults({ registrations, categories, users }: Props) {
  if (registrations.length === 0) return <p className="muted">No registrations yet.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Runner</th><th>Category</th><th>Status</th><th>Time (min : sec)</th><th></th></tr></thead>
        <tbody>
          {registrations.map((r) => {
            const u = users.find((x) => x.id === r.userId);
            return (
              <ResultRow
                key={r.id}
                reg={r}
                runner={u ? `${u.lastName} ${u.firstName}` : 'Unknown'}
                category={categories.find((c) => c.id === r.categoryId)?.name ?? '?'}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
