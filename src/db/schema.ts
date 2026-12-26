import { sql } from 'drizzle-orm';
import { check, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const tasks = pgTable(
  'tasks',
  {
    id: uuid().primaryKey().defaultRandom(),
    title: text().notNull(),
    description: text(),
    status: text({ enum: ['OPEN', 'IN_PROGRESS', 'DONE'] })
      .notNull()
      .default('OPEN'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check('tasks_title_length', sql`length(${t.title}) BETWEEN 1 AND 100`),
    check(
      'tasks_description_length',
      sql`length(${t.description}) BETWEEN 0 AND 500`,
    ),
    check(
      'tasks_status_check',
      sql`${t.status} IN ('OPEN', 'IN_PROGRESS', 'DONE')`,
    ),
  ],
);

export type Task = typeof tasks.$inferSelect;

export type NewTask = typeof tasks.$inferInsert;
