import { DrizzleQueryError } from 'drizzle-orm';
import { DatabaseError } from 'pg';

export const PG_FOREIGN_KEY_VIOLATION = '23503';
export const PG_UNIQUE_VIOLATION = '23505';

export function pgErrorCode(error: unknown) {
  if (
    error instanceof DrizzleQueryError &&
    error.cause instanceof DatabaseError
  ) {
    return error.cause.code;
  }
  return undefined;
}

export function pgErrorConstraint(error: unknown): string | undefined {
  if (
    error instanceof DrizzleQueryError &&
    error.cause instanceof DatabaseError
  ) {
    return error.cause.constraint;
  }
  return undefined;
}
