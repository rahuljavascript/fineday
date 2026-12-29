```mermaid
erDiagram
    users ||..o{ projects : creates
    users ||--o{ project_members : joins
    projects ||--o{ project_members : has
    projects ||..o{ tasks : contains
    projects ||..o{ project_labels : defines
    users o|..o{ tasks : assigned_to
    tasks ||--o{ task_labels : has
    project_labels ||--o{ task_labels : "used in"

    users {
        uuid id PK "default gen_random_uuid()"
        text name "NOT NULL, length 1-100"
        text email UK "NOT NULL, unique"
        timestamptz created_at "NOT NULL, default now()"
    }

    projects {
        uuid id PK "default gen_random_uuid()"
        text name "NOT NULL, length 1-50"
        text description "nullable"
        uuid creator_id FK "NOT NULL, on delete restrict"
        timestamptz created_at "NOT NULL, default now()"
    }

    project_members {
        uuid project_id PK, FK "NOT NULL, on delete cascade"
        uuid user_id PK, FK "NOT NULL, on delete cascade"
    }

    tasks {
        uuid id PK "default gen_random_uuid()"
        text title "NOT NULL, length 1-100"
        text description "nullable, length 0-500"
        text status "NOT NULL, default 'OPEN', IN ('OPEN','IN_PROGRESS','DONE')"
        timestamptz created_at "NOT NULL, default now()"
        uuid project_id FK "NOT NULL, on delete cascade"
        uuid assigned_to_id FK "nullable, on delete set null"
        date due_date "nullable"
        text priority "NOT NULL, default 'MEDIUM', IN ('LOW','MEDIUM','HIGH','URGENT')"
    }

    project_labels {
        uuid id PK "default gen_random_uuid()"
        text name "NOT NULL, unique with project_id"
        text colour "NOT NULL, hex colour"
        uuid project_id FK "NOT NULL, on delete cascade"
    }

    task_labels {
        uuid label_id PK, FK "NOT NULL, on delete cascade"
        uuid task_id PK, FK "NOT NULL, on delete cascade"
    }
```

Rule: A task can only use labels from its own project (checked in the service).

---

## Delete Behavior (`onDelete` Rules)

| Parent deleted | Child table / column | Rule | What happens in the system |
| --- | --- | --- | --- |
| `users` | `projects.creator_id` | `restrict` | **Blocked.** Postgres refuses to delete a user who still owns any project. Delete or reassign their projects first (or soft-delete the user). |
| `users` | `project_members.user_id` | `cascade` | Only that user's membership rows are deleted. Projects and other members remain untouched. |
| `users` | `tasks.assigned_to_id` | `set null` | Tasks stay intact, and `assigned_to_id` becomes `NULL` (unassigned). |
| `projects` | `project_members.project_id` | `cascade` | All membership rows for that project are deleted. Users remain untouched. |
| `projects` | `tasks.project_id` | `cascade` | All tasks inside that project are deleted (and their `task_labels` cascade too). |
| `projects` | `project_labels.project_id` | `cascade` | All labels defined for that project are deleted (and their `task_labels` cascade too). |
| `tasks` | `task_labels.task_id` | `cascade` | Only that task's label links are deleted. Labels remain reusable by other tasks. |
| `project_labels` | `task_labels.label_id` | `cascade` | Only that label's links to tasks are deleted. Tasks remain untouched. |

### Safe order to delete a user in the system
1. Check/handle projects where `creator_id = user.id` (transfer ownership or delete those projects first — otherwise `restrict` fails).
2. Delete the user row from `users` — Postgres automatically cleans up `project_members` (`cascade`) and unassigns `tasks.assigned_to_id` (`set null`).

---

## Adding `project_id NOT NULL` to Existing `tasks`

### What happens if you run the migration directly?
If `tasks` is **empty**, adding `project_id uuid NOT NULL REFERENCES projects(id)` succeeds immediately.

If `tasks` **already has rows**, Postgres rejects the migration:

```text
ERROR: column "project_id" of relation "tasks" contains null values
```

Because existing rows have no value for `project_id`, Postgres cannot satisfy the `NOT NULL` rule.

- **Local / dev (throwaway data):** Delete the old test rows (`TRUNCATE TABLE tasks;`), or backfill them, then run the migration.
- **Production (live data):** Never run `ADD COLUMN ... NOT NULL` in one shot. Use the **Expand → Backfill → Validate → Contract** pattern below for zero downtime.

---

## Production Zero-Downtime Migration Steps

Always set a short `lock_timeout` during DDL so a migration fails fast instead of queueing behind slow queries and stalling live traffic:

```sql
SET lock_timeout = '2s';
SET statement_timeout = '30s';
```

### 1. Expand — add nullable column & `NOT VALID` FK
Adding a nullable column with no volatile default is a fast metadata-only change. Marking the FK `NOT VALID` skips scanning existing rows (new and updated rows are still checked immediately):

```sql
ALTER TABLE tasks ADD COLUMN project_id uuid;

ALTER TABLE tasks
  ADD CONSTRAINT tasks_project_id_fkey
  FOREIGN KEY (project_id)
  REFERENCES projects(id)
  ON DELETE CASCADE
  NOT VALID;
```

Deploy the updated app so **all new tasks** write a valid `project_id`, while read paths still tolerate `project_id = NULL` during the rollout.

### 2. Backfill — assign a project to legacy rows in batches
Create a fallback project (for example, `"Inbox"` or `"Legacy Tasks"`) and update existing rows in small batches so you don't hold long row locks or spike WAL/replication lag:

```sql
-- Repeat in application script / loop until 0 rows are updated
WITH batch AS (
  SELECT id FROM tasks
  WHERE project_id IS NULL
  LIMIT 1000
)
UPDATE tasks
SET project_id = '<legacy-project-uuid>'
WHERE id IN (SELECT id FROM batch);
```

### 3. Validate — check constraints without blocking traffic
Both commands take a `SHARE UPDATE EXCLUSIVE` lock, which allows normal reads and writes to keep running:

```sql
-- Validate the foreign key against backfilled rows
ALTER TABLE tasks VALIDATE CONSTRAINT tasks_project_id_fkey;

-- Add and validate a temporary NOT NULL check constraint
ALTER TABLE tasks
  ADD CONSTRAINT tasks_project_id_not_null_chk
  CHECK (project_id IS NOT NULL)
  NOT VALID;

ALTER TABLE tasks VALIDATE CONSTRAINT tasks_project_id_not_null_chk;
```

*(Recommended on large tables)* Add an index on `tasks(project_id)` without blocking writes so future `DELETE FROM projects` cascades stay fast:

```sql
CREATE INDEX CONCURRENTLY idx_tasks_project_id ON tasks (project_id);
```

### 4. Contract — enforce `NOT NULL` and clean up
In PostgreSQL 12+, because `tasks_project_id_not_null_chk` is already validated, `SET NOT NULL` skips the full-table scan and finishes instantly:

```sql
ALTER TABLE tasks ALTER COLUMN project_id SET NOT NULL;
ALTER TABLE tasks DROP CONSTRAINT tasks_project_id_not_null_chk;
```

Finally, remove any temporary `NULL`-handling fallback code in the app (and sync the Drizzle schema/migration state).

> **Note on `drizzle-kit`:** Because `drizzle-kit` generates a single `ALTER TABLE` for `NOT NULL` + `FK` by default, split the migration into separate SQL files/deploys matching Steps 1–4 for production tables that already contain rows.
