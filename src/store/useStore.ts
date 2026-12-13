import { create } from 'zustand';
import { db } from '../db/db';
import { seedIfEmpty } from '../db/seed';
import { hashPassword, newSalt } from '../lib/security';
import { isPast, toSeconds } from '../lib/results';
import type { CategoryInput, EventInput, ProfileInput, RegisterInput } from '../lib/schemas';
import type { Category, RaceEvent, Registration, Status, User } from '../types';

const SESSION_KEY = 'opocket.userId';

type Err = string | null;

interface State {
  ready: boolean;
  users: User[];
  events: RaceEvent[];
  categories: Category[];
  registrations: Registration[];
  currentUserId: number | null;

  init(): Promise<void>;
  login(username: string, password: string): Promise<boolean>;
  register(input: RegisterInput): Promise<Err>;
  logout(): void;
  updateProfile(input: ProfileInput): Promise<Err>;

  saveEvent(input: EventInput, id?: number): Promise<{ error: Err; id: number | null }>;
  addCategory(eventId: number, input: CategoryInput): Promise<Err>;
  deleteCategory(categoryId: number): Promise<Err>;

  join(eventId: number, categoryId: number): Promise<Err>;
  unregister(registrationId: number): Promise<Err>;
  saveResult(registrationId: number, status: Status | null, minutes: number, seconds: number): Promise<Err>;
}

export const useStore = create<State>()((set, get) => {
  const refresh = async () => {
    const [users, events, categories, registrations] = await Promise.all([
      db.users.toArray(),
      db.events.toArray(),
      db.categories.toArray(),
      db.registrations.toArray(),
    ]);
    set({ users, events, categories, registrations });
  };

  const startSession = (id: number) => {
    localStorage.setItem(SESSION_KEY, String(id));
    set({ currentUserId: id });
  };

  const ownedEvent = (eventId: number) => {
    const { events, currentUserId } = get();
    return events.find((e) => e.id === eventId && e.organizerId === currentUserId) ?? null;
  };

  return {
    ready: false,
    users: [],
    events: [],
    categories: [],
    registrations: [],
    currentUserId: null,

    async init() {
      await seedIfEmpty();
      await refresh();
      const stored = Number(localStorage.getItem(SESSION_KEY)) || null;
      const valid = stored !== null && get().users.some((u) => u.id === stored);
      set({ currentUserId: valid ? stored : null, ready: true });
    },

    async login(username, password) {
      const user = get().users.find((u) => u.username.toLowerCase() === username.trim().toLowerCase());
      if (!user) return false;
      if ((await hashPassword(password, user.salt)) !== user.passwordHash) return false;
      startSession(user.id);
      return true;
    },

    async register(input) {
      const taken = get().users.some((u) => u.username.toLowerCase() === input.username.toLowerCase());
      if (taken) return 'This username is already taken.';
      const { password, ...rest } = input;
      const salt = newSalt();
      const id = await db.users.add({ ...rest, salt, passwordHash: await hashPassword(password, salt) } as User);
      await refresh();
      startSession(id);
      return null;
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
      set({ currentUserId: null });
    },

    async updateProfile(input) {
      const id = get().currentUserId;
      if (id === null) return 'You must be logged in.';
      await db.users.update(id, input);
      await refresh();
      return null;
    },

    async saveEvent(input, id) {
      const me = get().currentUserId;
      if (me === null) return { error: 'You must be logged in.', id: null };
      if (id === undefined) {
        const newId = await db.events.add({ ...input, organizerId: me } as RaceEvent);
        await refresh();
        return { error: null, id: newId };
      }
      if (!ownedEvent(id)) return { error: 'Only the organizer can edit this event.', id: null };
      await db.events.update(id, input);
      await refresh();
      return { error: null, id };
    },

    async addCategory(eventId, input) {
      if (!ownedEvent(eventId)) return 'Only the organizer can edit categories.';
      await db.categories.add({ ...input, eventId } as Category);
      await refresh();
      return null;
    },

    async deleteCategory(categoryId) {
      const cat = get().categories.find((c) => c.id === categoryId);
      if (!cat || !ownedEvent(cat.eventId)) return 'Only the organizer can edit categories.';
      await db.registrations.where('categoryId').equals(categoryId).delete();
      await db.categories.delete(categoryId);
      await refresh();
      return null;
    },

    async join(eventId, categoryId) {
      const { currentUserId, events, categories, registrations } = get();
      if (currentUserId === null) return 'You must be logged in.';
      const event = events.find((e) => e.id === eventId);
      if (!event) return 'Event not found.';
      if (isPast(event.date)) return 'This event has already taken place.';
      if (!categories.some((c) => c.id === categoryId && c.eventId === eventId)) return 'Choose a valid category.';
      if (registrations.some((r) => r.userId === currentUserId && r.eventId === eventId)) {
        return 'You are already registered for this event.';
      }
      await db.registrations.add({
        userId: currentUserId,
        eventId,
        categoryId,
        status: null,
        durationInSeconds: null,
      } as Registration);
      await refresh();
      return null;
    },

    async unregister(registrationId) {
      const reg = get().registrations.find((r) => r.id === registrationId);
      if (!reg || reg.userId !== get().currentUserId) return 'You can only cancel your own registration.';
      await db.registrations.delete(registrationId);
      await refresh();
      return null;
    },

    async saveResult(registrationId, status, minutes, seconds) {
      const reg = get().registrations.find((r) => r.id === registrationId);
      if (!reg || !ownedEvent(reg.eventId)) return 'Only the organizer can enter results.';
      await db.registrations.update(registrationId, {
        status,
        durationInSeconds: status === 'OK' ? toSeconds(minutes, seconds) : null,
      });
      await refresh();
      return null;
    },
  };
});

export const selectCurrentUser = (s: State) => s.users.find((u) => u.id === s.currentUserId) ?? null;
