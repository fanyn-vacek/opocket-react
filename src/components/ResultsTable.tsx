import { formatDuration, rankedResults } from '../lib/results';
import type { Category, Registration, User } from '../types';

interface Props {
  categories: Category[];
  registrations: Registration[];
  users: User[];
}

export default function ResultsTable({ categories, registrations, users }: Props) {
  const name = (id: number) => {
    const u = users.find((x) => x.id === id);
    return u ? `${u.lastName} ${u.firstName}` : 'Unknown';
  };

  return (
    <>
      {categories.map((cat) => {
        const regs = registrations.filter((r) => r.categoryId === cat.id);
        const ranked = rankedResults(regs);
        const others = regs.filter((r) => r.status && r.status !== 'OK');
        return (
          <section key={cat.id} className="results-block">
            <h3>{cat.name} <span className="muted">{cat.length} km, {cat.climbing} m</span></h3>
            {ranked.length === 0 && others.length === 0 ? (
              <p className="muted">No results yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Runner</th><th>Time</th></tr></thead>
                  <tbody>
                    {ranked.map((r) => (
                      <tr key={r.id}><td>{r.rank}</td><td>{name(r.userId)}</td><td>{formatDuration(r.durationInSeconds)}</td></tr>
                    ))}
                    {others.map((r) => (
                      <tr key={r.id}><td>–</td><td>{name(r.userId)}</td><td>{r.status}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
