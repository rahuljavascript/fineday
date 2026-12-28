import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { GetTaskFilterDto } from './dto/get-task-filter.dto.js';

import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../db/database.js';
import { projectMembers, type Task, tasks } from '../db/schema.js';
import { and, eq, ilike, or } from 'drizzle-orm';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import { PG_FOREIGN_KEY_VIOLATION, pgErrorCode } from '../db/pg-errors.js';

@Injectable()
export class TasksService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async findAll({
    status,
    search,
    projectId,
    assignedToId,
    priority,
  }: GetTaskFilterDto): Promise<Task[]> {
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
          projectId ? eq(tasks.projectId, projectId) : undefined,
          assignedToId ? eq(tasks.assignedToId, assignedToId) : undefined,
          priority ? eq(tasks.priority, priority) : undefined,
        ),
      );
    return allTask;
  }

  async createTask({
    title,
    description,
    projectId,
    assignedToId,
    dueDate,
    priority,
  }: CreateTaskDto): Promise<Task> {
    try {
      if (
        assignedToId &&
        !(await this.isProjectMember(projectId, assignedToId))
      ) {
        throw new BadRequestException(
          `User with userId ${assignedToId} does not belong to project with projectId ${projectId}`,
        );
      }
      const [created] = await this.db
        .insert(tasks)
        .values({
          title,
          description,
          projectId,
          assignedToId,
          dueDate,
          priority,
        })
        .returning();

      return created;
    } catch (error) {
      if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          `Project with projectId = ${projectId} does not exist`,
        );
      }
      throw error;
    }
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
    {
      title,
      description,
      status,
      assignedToId,
      dueDate,
      priority,
    }: UpdateTaskDto,
  ): Promise<Task> {
    const changes: Partial<
      Pick<
        Task,
        | 'title'
        | 'description'
        | 'status'
        | 'dueDate'
        | 'priority'
        | 'assignedToId'
      >
    > = {};

    if (title !== undefined) {
      changes.title = title;
    }

    if (description !== undefined) {
      changes.description = description;
    }

    if (status !== undefined) {
      changes.status = status;
    }

    if (dueDate !== undefined) {
      changes.dueDate = dueDate;
    }

    if (priority !== undefined) {
      changes.priority = priority;
    }

    if (assignedToId !== undefined) {
      changes.assignedToId = assignedToId;
    }

    try {
      if (Object.keys(changes).length === 0) {
        return await this.findTask(id);
      } else if (assignedToId) {
        const { projectId } = await this.findTask(id);

        if (!(await this.isProjectMember(projectId, assignedToId))) {
          throw new BadRequestException(
            `User with userId ${assignedToId} does not belong to project with projectId ${projectId}`,
          );
        }
      }

      const [updated] = await this.db
        .update(tasks)
        .set(changes)
        .where(eq(tasks.id, id))
        .returning();

      if (!updated) {
        throw new NotFoundException(`Task with id ${id} not found`);
      }

      return updated;
    } catch (error) {
      if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          `User with userId ${assignedToId} does not exist.`,
        );
      }

      throw error;
    }
  }

  async removeTask(id: string): Promise<void> {
    const [deleted] = await this.db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning();

    if (!deleted) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }
  }

  private async isProjectMember(
    projectId: string,
    userId: string,
  ): Promise<boolean> {
    const [member] = await this.db
      .select({ userId: projectMembers.userId })
      .from(projectMembers)
      .where(
        and(
          eq(projectMembers.projectId, projectId),
          eq(projectMembers.userId, userId),
        ),
      )
      .limit(1);

    return Boolean(member);
  }
}
