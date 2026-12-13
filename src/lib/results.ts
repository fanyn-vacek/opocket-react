import type { Registration } from '../types';

export const toSeconds = (minutes: number, seconds: number) => minutes * 60 + seconds;

export function formatDuration(totalSeconds: number | null): string {
  if (totalSeconds === null) return '–';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

export function todayISO(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const isPast = (date: string, today: string = todayISO()) => date < today;

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('cs-CZ');
}

export function splitByDate<T extends { date: string }>(items: T[], today: string = todayISO()) {
  return {
    upcoming: items.filter((i) => i.date >= today).sort((a, b) => a.date.localeCompare(b.date)),
    past: items.filter((i) => i.date < today).sort((a, b) => b.date.localeCompare(a.date)),
  };
}

const hasValidTime = (r: Registration) => r.status === 'OK' && r.durationInSeconds !== null;

export function computeRank(reg: Registration, all: Registration[]): number {
  if (!hasValidTime(reg)) return 0;
  const faster = all.filter(
    (r) => r.categoryId === reg.categoryId && hasValidTime(r) && r.durationInSeconds! < reg.durationInSeconds!,
  ).length;
  return faster + 1;
}

export function rankedResults(regs: Registration[]) {
  return regs
    .filter(hasValidTime)
    .sort((a, b) => a.durationInSeconds! - b.durationInSeconds!)
    .map((r) => ({ ...r, rank: computeRank(r, regs) }));
}
