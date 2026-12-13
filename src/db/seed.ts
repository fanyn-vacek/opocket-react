import { db } from './db';
import { hashPassword, newSalt } from '../lib/security';
import { todayISO } from '../lib/results';
import type { Status } from '../types';

export const DEMO_PASSWORD = 'heslo123';

const inDays = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return todayISO(d);
};

async function makeUser(username: string, firstName: string, lastName: string) {
  const salt = newSalt();
  return {
    username,
    firstName,
    lastName,
    email: `${username}@example.com`,
    salt,
    passwordHash: await hashPassword(DEMO_PASSWORD, salt),
  };
}

type CatSpec = [name: string, length: number, climbing: number];
const addCategories = (eventId: number, specs: CatSpec[]) =>
  db.categories.bulkAdd(
    specs.map(([name, length, climbing]) => ({ eventId, name, length, climbing })),
    { allKeys: true },
  );

async function doSeed() {
  if ((await db.users.count()) > 0) return;

  const [fanyn, petr, eva] = await db.users.bulkAdd(
    [
      await makeUser('fanyn', 'Fanyn', 'Vacek'),
      await makeUser('petr', 'Petr', 'Svoboda'),
      await makeUser('eva', 'Eva', 'Dvořáková'),
    ],
    { allKeys: true },
  );

  const [e1, e2, e3, e4, e5] = await db.events.bulkAdd(
    [
      { name: 'Oblastní žebříček 1', location: 'Luže', date: inDays(-45), mapName: 'Luže 1:10 000', organizerId: fanyn },
      { name: 'Oblastní žebříček 2', location: 'Pardubice', date: inDays(-14), mapName: 'Pardubice sprint', organizerId: petr },
      { name: 'Oblastní žebříček 3', location: 'Chrudim', date: inDays(-3), mapName: 'Chrudim les', organizerId: fanyn },
      { name: 'Oblastní žebříček 4', location: 'Skuteč', date: inDays(9), mapName: 'Skuteč 1:15 000', organizerId: petr },
      { name: 'Oblastní žebříček 5', location: 'Radim', date: inDays(30), mapName: 'Radim', organizerId: fanyn },
    ],
    { allKeys: true },
  );

  const [c1D, c1H, c1R] = await addCategories(e1, [['D21', 5.2, 180], ['H21', 7.4, 260], ['HDR', 2.1, 40]]);
  const [c2D, c2H] = await addCategories(e2, [['D21', 3.1, 25], ['H21', 3.8, 30]]);
  const [c3D, c3H] = await addCategories(e3, [['D21', 4.9, 150], ['H21', 6.3, 210]]);
  const [c4D, c4H] = await addCategories(e4, [['D21', 5.0, 140], ['H21', 6.8, 200], ['HDR', 2.0, 30]]);
  await addCategories(e5, [['D21', 9.5, 320], ['H21', 12.0, 450]]);
  void c1R; void c4H;

  const reg = (userId: number, eventId: number, categoryId: number, status: Status | null = null, duration: number | null = null) => ({
    userId,
    eventId,
    categoryId,
    status,
    durationInSeconds: duration,
  });

  await db.registrations.bulkAdd([
    reg(fanyn, e1, c1D, 'OK', 2712),
    reg(eva, e1, c1D, 'OK', 2954),
    reg(petr, e1, c1H, 'OK', 3340),
    reg(fanyn, e2, c2D, 'OK', 1260),
    reg(eva, e2, c2D, 'MP'),
    reg(petr, e2, c2H, 'OK', 1185),
    reg(fanyn, e3, c3D, 'OK', 3010),
    reg(eva, e3, c3D, 'OK', 2890),
    reg(petr, e3, c3H, 'DNF'),
    reg(fanyn, e4, c4D),
    reg(petr, e4, c4D),
  ]);
}

let seeding: Promise<void> | null = null;

export const seedIfEmpty = () => (seeding ??= doSeed());
