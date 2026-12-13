import { describe, expect, it } from 'vitest';
import { categorySchema, eventSchema, registerSchema, resultSchema, validate } from './schemas';

describe('registerSchema', () => {
  const valid = { firstName: 'Fanyn', lastName: 'Vacek', email: 'fanyn@example.com', username: 'fanyn', password: 'heslo123' };

  it('accepts valid data', () => expect(validate(registerSchema, valid).ok).toBe(true));
  it('rejects a short password and a bad e-mail', () => {
    const res = validate(registerSchema, { ...valid, password: '123', email: 'nope' });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(Object.keys(res.errors)).toEqual(expect.arrayContaining(['password', 'email']));
  });
  it('rejects unsafe characters in username', () => {
    expect(validate(registerSchema, { ...valid, username: '<script>' }).ok).toBe(false);
  });
});

describe('eventSchema', () => {
  it('requires an ISO date', () => {
    expect(validate(eventSchema, { name: 'Race', location: 'Luže', date: '', mapName: '' }).ok).toBe(false);
    expect(validate(eventSchema, { name: 'Race', location: 'Luže', date: '2026-05-14', mapName: '' }).ok).toBe(true);
  });
});

describe('categorySchema', () => {
  it('coerces numeric strings from form inputs', () => {
    const res = validate(categorySchema, { name: 'H21', length: '7.4', climbing: '260' });
    expect(res.ok && res.data).toEqual({ name: 'H21', length: 7.4, climbing: 260 });
  });
  it('rejects zero length and negative climbing', () => {
    expect(validate(categorySchema, { name: 'H21', length: '0', climbing: '10' }).ok).toBe(false);
    expect(validate(categorySchema, { name: 'H21', length: '5', climbing: '-1' }).ok).toBe(false);
  });
});

describe('resultSchema', () => {
  it('requires a positive time for OK', () => {
    expect(validate(resultSchema, { status: 'OK', minutes: '0', seconds: '0' }).ok).toBe(false);
    expect(validate(resultSchema, { status: 'OK', minutes: '12', seconds: '30' }).ok).toBe(true);
  });
  it('does not need a time for MP / DNF', () => {
    expect(validate(resultSchema, { status: 'DNF', minutes: '0', seconds: '0' }).ok).toBe(true);
  });
  it('rejects seconds above 59', () => {
    expect(validate(resultSchema, { status: 'OK', minutes: '1', seconds: '75' }).ok).toBe(false);
  });
});
