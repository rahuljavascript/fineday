import { Injectable, NotFoundException } from '@nestjs/common';

import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { GetTaskFilterDto } from './dto/get-task-filter.dto.js';

import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../db/database.js';
import { type Task, tasks } from '../db/schema.js';
import { and, eq, ilike, or } from 'drizzle-orm';
import type { UpdateTaskDto } from './dto/update-task.dto.js';

@Injectable()
export class TasksService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async findAll({ status, search }: GetTaskFilterDto): Promise<Task[]> {
    const allTask: Task[] = await this.db
      .select()
      .from(tasks)
      .where(
        and(
          status ? eq(tasks.status, status) : undefined,
          search
            ? or(
                ilike(tasks.title, `%${search}%`),
                ilike(tasks.description, `%${search}%`),
              )
            : undefined,
        ),
      );
    return allTask;
  }

  async createTask({ title, description }: CreateTaskDto): Promise<Task> {
    const [created] = await this.db
      .insert(tasks)
      .values({ title, description })
      .returning();

    return created;
  }

  async findTask(id: string): Promise<Task> {
    const [task] = await this.db.select().from(tasks).where(eq(tasks.id, id));

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }
    return task;
  }

  async updateTask(
    id: string,
    { title, description, status }: UpdateTaskDto,
  ): Promise<Task> {
    const changes: Partial<Pick<Task, 'title' | 'description' | 'status'>> = {};

    if (title !== undefined) {
      changes.title = title;
    }

    if (description !== undefined) {
      changes.description = description;
    }

    if (status !== undefined) {
      changes.description = status;
    }

    if(Object.keys(changes).length === 0) {
      return this.findTask(id);
    }

    const [updated] = await this.db
      .update(tasks)
      .set({ title, description, status })
      .where(eq(tasks.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    return updated;
  }

  async removeTask(id: string): Promise<Task> {
    const [deleted] = await this.db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning();

    if (!deleted) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }
    return deleted;
  }
}
