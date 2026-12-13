import Dexie, { type EntityTable } from 'dexie';
import type { Category, RaceEvent, Registration, User } from '../types';

export const db = new Dexie('opocket') as Dexie & {
  users: EntityTable<User, 'id'>;
  events: EntityTable<RaceEvent, 'id'>;
  categories: EntityTable<Category, 'id'>;
  registrations: EntityTable<Registration, 'id'>;
};

db.version(1).stores({
  users: '++id, &username',
  events: '++id, organizerId, date',
  categories: '++id, eventId',
  registrations: '++id, userId, eventId, categoryId',
});
