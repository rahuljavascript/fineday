import { randomBytes, scryptSync } from 'node:crypto';
import { PasswordService } from './password.service.js';

describe('PasswordService', () => {
  const service = new PasswordService();
  const password = 'correct-horse-battery-staple';
  let storedHash: string;

  beforeAll(async () => {
    storedHash = await service.hash(password);
  });

  it('produces a hash in the scrypt$N$r$p$salt$hash format', () => {
    const parts = storedHash.split('$');
    expect(parts).toHaveLength(6);
    expect(parts[0]).toBe('scrypt');
    expect(Number(parts[1])).toBe(2 ** 17);
    expect(Number(parts[2])).toBe(8);
    expect(Number(parts[3])).toBe(1);
    expect(Buffer.from(parts[4], 'base64')).toHaveLength(16);
    expect(Buffer.from(parts[5], 'base64')).toHaveLength(64);
  });

  it('generates a different hash each time for the same password', async () => {
    const anotherHash = await service.hash(password);
    expect(anotherHash).not.toBe(storedHash);
  });

  it('returns true for a matching password', async () => {
    await expect(service.verify(password, storedHash)).resolves.toBe(true);
  });

  it('returns false for a wrong password', async () => {
    await expect(service.verify('wrong-password', storedHash)).resolves.toBe(
      false,
    );
  });

  it('verifies a stored hash created with a different key length and cost', async () => {
    const salt = randomBytes(16);
    const derived = scryptSync(password, salt, 32, { N: 1024, r: 8, p: 1 });
    const legacyHash = `scrypt$1024$8$1$${salt.toString('base64')}$${derived.toString('base64')}`;

    await expect(service.verify(password, legacyHash)).resolves.toBe(true);
    await expect(service.verify('wrong-password', legacyHash)).resolves.toBe(
      false,
    );
  });

  it.each([
    ['empty string', ''],
    ['wrong algorithm', 'bcrypt$10$8$1$AAAA$BBBB'],
    ['too few parts', 'scrypt$16384$8$1$AAAA'],
    ['too many parts', 'scrypt$16384$8$1$AAAA$BBBB$extra'],
    ['non-numeric N', 'scrypt$abc$8$1$AAAA$BBBB'],
    ['zero N', 'scrypt$0$8$1$AAAA$BBBB'],
    ['non-power-of-two N', 'scrypt$3$8$1$AAAA$BBBB'],
    ['zero r', 'scrypt$16384$0$1$AAAA$BBBB'],
    ['zero p', 'scrypt$16384$8$0$AAAA$BBBB'],
    ['empty salt', 'scrypt$16384$8$1$$BBBB'],
    ['empty hash', 'scrypt$16384$8$1$AAAA$'],
    ['N too large for maxmem', `scrypt$${2 ** 20}$8$1$AAAA$BBBB`],
  ])('returns false for malformed stored hash: %s', async (_label, badHash) => {
    await expect(service.verify(password, badHash)).resolves.toBe(false);
  });
});
