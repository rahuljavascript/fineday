import { Injectable } from '@nestjs/common';
import {
  randomBytes,
  scrypt,
  type ScryptOptions,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
) => Promise<Buffer>;

const N = 2 ** 17;
const r = 8;
const p = 1;
const KEYLEN = 64;
const MAXMEM = 256 * 1024 * 1024; //scrypt needs ~ 128 MB with these settings

@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16);
    const saltB64 = salt.toString('base64');

    const derivedKey = await scryptAsync(password, salt, KEYLEN, {
      N,
      r,
      p,
      maxmem: MAXMEM,
    });
    const hashB64 = derivedKey.toString('base64');

    const result = `scrypt$${N}$${r}$${p}$${saltB64}$${hashB64}`;

    return result;
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') {
      return false;
    }

    const [, nStr, rStr, pStr, saltB64, hashB64] = parts;
    const parsedN = Number(nStr);
    const parsedR = Number(rStr);
    const parsedP = Number(pStr);

    if (
      !Number.isSafeInteger(parsedN) ||
      !Number.isSafeInteger(parsedR) ||
      !Number.isSafeInteger(parsedP) ||
      parsedN <= 1 ||
      (parsedN & (parsedN - 1)) !== 0 ||
      parsedR < 1 ||
      parsedP < 1
    ) {
      return false;
    }

    const salt = Buffer.from(saltB64, 'base64');
    const expectedKey = Buffer.from(hashB64, 'base64');
    if (salt.length === 0 || expectedKey.length === 0) {
      return false;
    }

    let derivedKey: Buffer;
    try {
      derivedKey = await scryptAsync(password, salt, expectedKey.length, {
        N: parsedN,
        r: parsedR,
        p: parsedP,
        maxmem: MAXMEM,
      });
    } catch {
      return false;
    }

    if (derivedKey.length !== expectedKey.length) {
      return false;
    }

    return timingSafeEqual(derivedKey, expectedKey);
  }
}
