import { sql } from 'drizzle-orm';
import {
  check,
  date,
  pgTable,
  text,
  timestamp,
  uuid,
  unique,
  primaryKey,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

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
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, {
        onDelete: 'cascade',
      }),
    assignedToId: uuid('assigned_to_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    dueDate: date('due_date'),
    priority: text({ enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] })
      .notNull()
      .default('MEDIUM'),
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
    check(
      'tasks_priority_check',
      sql`${t.priority} IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')`,
    ),
  ],
);

export type Task = typeof tasks.$inferSelect;

export type NewTask = typeof tasks.$inferInsert;

export const users = pgTable(
  'users',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    email: text().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check('users_name_length', sql`length(${t.name}) BETWEEN 1 AND 100`),
    uniqueIndex('user_email_lower_unique').on(sql`lower(${t.email})`),
  ],
);

export type User = typeof users.$inferSelect;

export const projects = pgTable(
  'projects',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    description: text(),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => users.id, {
        onDelete: 'restrict',
      }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check('projects_name_length', sql`length(${t.name}) BETWEEN 1 AND 50`),
  ],
);

export type Project = typeof projects.$inferSelect;

export const projectMembers = pgTable(
  'project_members',
  {
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, {
        onDelete: 'cascade',
      }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.userId] })],
);

export type ProjectMember = typeof projectMembers.$inferSelect;

export const projectLabels = pgTable(
  'project_labels',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    colour: text().notNull(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, {
        onDelete: 'cascade',
      }),
  },
  (t) => [
    unique('project_labels_project_id_name_unique').on(t.projectId, t.name),
    check(
      'project_labels_colour_hex_check',
      sql`${t.colour} ~ '^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$'`,
    ),
  ],
);

export type ProjectLabel = typeof projectLabels.$inferSelect;

export const taskLabels = pgTable(
  'task_labels',
  {
    labelId: uuid('label_id')
      .notNull()
      .references(() => projectLabels.id, {
        onDelete: 'cascade',
      }),
    taskId: uuid('task_id')
      .notNull()
      .references(() => tasks.id, {
        onDelete: 'cascade',
      }),
  },
  (t) => [primaryKey({ columns: [t.labelId, t.taskId] })],
);

export type TaskLabel = typeof taskLabels.$inferSelect;

export type LabelSummary = Pick<ProjectLabel, 'id' | 'name' | 'colour'>;

export type TaskWithLabels = Task & { labels: LabelSummary[] };
