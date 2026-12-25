-- Create table tasks
CREATE TABLE tasks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL CHECK(length(title) BETWEEN 1 AND 100),
    description text CHECK(length(description) BETWEEN 0 AND 500),
    status text NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'IN_PROGRESS', 'DONE')),
    created_at timestamptz NOT NULL DEFAULT now()
);

-- createTask with RETURNING *
INSERT INTO tasks (title, description) 
VALUES ('My first task', 'This is the description of the task')
RETURNING *;

INSERT INTO tasks (title, description) 
VALUES ('2nd', 'yet another task')
RETURNING *;

-- Find all with no filter

SELECT * 
FROM tasks;


-- Find all with status only
SELECT *
FROM tasks
WHERE status = 'OPEN';

SELECT *
FROM tasks
WHERE status = 'IN_PROGRESS';


-- find all with search only (title or description case-insensitive)
SELECT *
FROM tasks
WHERE title ILIKE '%first%' OR description ILIKE '%first%';


-- find all with status and search
SELECT *
FROM tasks
WHERE status = 'OPEN' 
    AND (title LIKE '%yet%' OR description LIKE '%yet%');


-- find task
SELECT *
FROM tasks
WHERE id = 'f304607f-eca6-42f2-8194-4834a5ce00ab';

-- update task (only status) with returning *

UPDATE tasks
SET status = 'IN_PROGRESS'
WHERE id = 'f304607f-eca6-42f2-8194-4834a5ce00ab'
RETURNING *;

-- remove task
DELETE
FROM tasks
WHERE id = 'f304607f-eca6-42f2-8194-4834a5ce00ab'
RETURNING *;

-- comments 3 check point  answer
    -- 1.  Because our data base can be updated from other source/service also.
    -- 2.  It's the job of service to return 404 and code can know by return as Delete 0
    -- 3.  If we don't give id in update then it will update all rows of the 'relation/table' 
    --      to avoid happening such things we can use BEGIN; and ROLLBACK;
    --      When we write any query after BEGIN; it will be in transaction 
    --      and it will not premanentely update untill we write COMMIT; other connections can't see your changes
    --      Only our session sees them. This is called "Isolation" in ACID
    --      and if we have to revert we can write ROLLBACK; so queries from BEGIN; to ROLLBACK; will be reverted.