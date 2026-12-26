```mermaid
erDiagram
    users ||..o{ projects : creates
    users ||..o{ project_members : joins
    projects ||..o{ project_members : has
    projects ||..o{ tasks : contains
    projects ||..o{ project_labels : defines
    users o|..o{ tasks : assigned_to
    tasks ||..o{ task_labels : has
    project_labels ||..o{task_labels : "used in"
    

    users {
        uuid id PK
        text name "NOT NULL, length 1-100"
        text email "NOT NULL unique"
        timestamptz created_at "NOT NULL, default now()"
    }

    projects {
        uuid id PK
        text name "NOT NULL, length 1-100"
        text description
        uuid creator_id FK
        timestamptz created_at "NOT NULL, default now()"
    }

    project_members {
        uuid project_id PK,FK
        uuid user_id PK, FK
    }

    tasks {
        uuid id PK "default gen_random_uuid()"
        text title "NOT NULL, length 1-100"
        text description "nullable, length 0-500"
        text status "NOT NULL, default 'OPEN', IN ('OPEN','IN_PROGRESS','DONE')"
        timestamptz created_at "NOT NULL, default now()"
        uuid project_id FK
        uuid assigned_to_id FK
        timestamptz due_date
        text priority "NOT NULL, default 'MEDIUM', IN ('LOW','MEDIUM','HIGH', 'URGENT')"
    }

    project_labels {
        uuid id PK "default gen_random_uuid()"
        text name "NOT NULL unique per project"
        text colour
        uuid project_id FK
    }

    task_labels {
        uuid label_id PK,FK
        uuid task_id PK,FK
        
    }

```
