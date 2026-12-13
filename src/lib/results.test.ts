import { describe, expect, it } from 'vitest';
import { computeRank, formatDuration, isPast, rankedResults, splitByDate, toSeconds } from './results';
import type { Registration } from '../types';

const reg = (id: number, categoryId: number, status: Registration['status'], duration: number | null): Registration => ({
  id,
  userId: id,
  eventId: 1,
  categoryId,
  status,
  durationInSeconds: duration,
});

describe('time helpers', () => {
  it('converts minutes and seconds', () => expect(toSeconds(45, 12)).toBe(2712));
  it('formats short and long durations', () => {
    expect(formatDuration(2712)).toBe('45:12');
    expect(formatDuration(3725)).toBe('1:02:05');
    expect(formatDuration(null)).toBe('–');
  });
});

describe('computeRank', () => {
  const all = [
    reg(1, 10, 'OK', 1800),
    reg(2, 10, 'OK', 1200),
    reg(3, 10, 'MP', null),
    reg(4, 10, 'OK', 1800),
    reg(5, 20, 'OK', 600),
  ];

  it('ranks by time within the category', () => {
    expect(computeRank(all[1], all)).toBe(1);
    expect(computeRank(all[0], all)).toBe(2);
  });
  it('gives equal times the same rank', () => expect(computeRank(all[3], all)).toBe(2));
  it('does not rank MP / DNF / DSQ or missing times', () => {
    expect(computeRank(all[2], all)).toBe(0);
    expect(computeRank(reg(9, 10, null, null), all)).toBe(0);
  });
  it('ignores other categories', () => expect(computeRank(all[4], all)).toBe(1));
});

describe('rankedResults', () => {
  it('returns only valid results sorted by time', () => {
    const out = rankedResults([reg(1, 1, 'OK', 300), reg(2, 1, 'DNF', null), reg(3, 1, 'OK', 100)]);
    expect(out.map((r) => [r.id, r.rank])).toEqual([[3, 1], [1, 2]]);
  });
});

describe('dates', () => {
  it('detects past events (today is not past)', () => {
    expect(isPast('2026-05-01', '2026-05-02')).toBe(true);
    expect(isPast('2026-05-02', '2026-05-02')).toBe(false);
  });
  it('splits into upcoming (ascending) and past (descending)', () => {
    const items = [{ date: '2026-03-01' }, { date: '2026-06-01' }, { date: '2026-01-01' }, { date: '2026-05-10' }];
    const { upcoming, past } = splitByDate(items, '2026-05-01');
    expect(upcoming.map((i) => i.date)).toEqual(['2026-05-10', '2026-06-01']);
    expect(past.map((i) => i.date)).toEqual(['2026-03-01', '2026-01-01']);
  });
});
