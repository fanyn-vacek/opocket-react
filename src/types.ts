export const STATUSES = ['OK', 'MP', 'DNF', 'DSQ'] as const;
export type Status = (typeof STATUSES)[number];

export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  salt: string;
}

export interface RaceEvent {
  id: number;
  name: string;
  location: string;

  date: string;
  mapName: string;
  organizerId: number;
}

export interface Category {
  id: number;
  eventId: number;
  name: string;

  length: number;

  climbing: number;
}

export interface Registration {
  id: number;
  userId: number;
  eventId: number;
  categoryId: number;
  durationInSeconds: number | null;
  status: Status | null;
}
