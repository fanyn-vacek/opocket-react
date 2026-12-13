import { z } from 'zod';

const text = (label: string, min = 1, max = 100) =>
  z.string().trim().min(min, `${label} is required`).max(max, `${label} is too long`);

export const loginSchema = z.object({
  username: text('Username'),
  password: z.string().min(1, 'Password is required'),
});

export const profileSchema = z.object({
  firstName: text('First name', 1, 50),
  lastName: text('Last name', 1, 50),
  email: z.string().trim().email('Enter a valid e-mail address'),
});

export const registerSchema = profileSchema.extend({
  username: z
    .string()
    .trim()
    .min(3, 'Username must have at least 3 characters')
    .max(30)
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Use only letters, numbers and _ . -'),
  password: z.string().min(8, 'Password must have at least 8 characters'),
});

export const eventSchema = z.object({
  name: text('Name', 3),
  location: text('Location', 2),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date'),
  mapName: z.string().trim().max(100).default(''),
});

export const categorySchema = z.object({
  name: text('Category name', 1, 10),
  length: z.coerce.number({ invalid_type_error: 'Length must be a number' }).positive('Length must be above 0'),
  climbing: z.coerce.number({ invalid_type_error: 'Climbing must be a number' }).int().min(0, 'Climbing cannot be negative'),
});

export const resultSchema = z
  .object({
    status: z.enum(['OK', 'MP', 'DNF', 'DSQ']).nullable(),
    minutes: z.coerce.number().int('Minutes must be a whole number').min(0).max(999),
    seconds: z.coerce.number().int('Seconds must be a whole number').min(0).max(59, 'Seconds must be 0–59'),
  })
  .refine((d) => d.status !== 'OK' || d.minutes * 60 + d.seconds > 0, {
    message: 'An OK result needs a time above 0',
    path: ['seconds'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type EventInput = z.infer<typeof eventSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; errors: Record<string, string> };

export function validate<S extends z.ZodTypeAny>(schema: S, data: unknown): ValidationResult<z.output<S>> {
  const parsed = schema.safeParse(data);
  if (parsed.success) return { ok: true, data: parsed.data };
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}
