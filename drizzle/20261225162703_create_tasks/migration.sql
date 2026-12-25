CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"title" text NOT NULL,
	"description" text,
	"status" text DEFAULT 'OPEN' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "books_title_length" CHECK (length("title") BETWEEN 1 AND 200),
	CONSTRAINT "books_description_length" CHECK (length("description") BETWEEN 0 AND 500),
	CONSTRAINT "books_status_check" CHECK ("status" IN ('OPEN', 'IN_PROGRESS', 'DONE'))
);
