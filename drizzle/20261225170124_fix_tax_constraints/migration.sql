ALTER TABLE "tasks" DROP CONSTRAINT "books_title_length";--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "books_description_length";--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "books_status_check";--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_title_length" CHECK (length("title") BETWEEN 1 AND 100);--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_description_length" CHECK (length("description") BETWEEN 0 AND 500);--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_status_check" CHECK ("status" IN ('OPEN', 'IN_PROGRESS', 'DONE'));