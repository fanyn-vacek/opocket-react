import { describe, expect, it } from 'vitest';
import { hashPassword, newSalt } from './security';

describe('password hashing', () => {
  it('is deterministic for the same password and salt', async () => {
    const salt = newSalt();
    expect(await hashPassword('heslo123', salt)).toBe(await hashPassword('heslo123', salt));
  });
  it('differs for another salt or password', async () => {
    const a = await hashPassword('heslo123', 'aa');
    expect(a).not.toBe(await hashPassword('heslo123', 'bb'));
    expect(a).not.toBe(await hashPassword('heslo124', 'aa'));
  });
  it('never contains the plain password', async () => {
    expect(await hashPassword('heslo123', newSalt())).not.toContain('heslo123');
  });
});
