import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { GetTaskFilterDto } from './dto/get-task-filter.dto.js';

import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../db/database.js';
import {
  type LabelSummary,
  projectLabels,
  projectMembers,
  type Task,
  type TaskLabel,
  taskLabels,
  tasks,
  type TaskWithLabels,
} from '../db/schema.js';
import { and, eq, exists, ilike, inArray, or } from 'drizzle-orm';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import {
  PG_CONSTRAINTS,
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
  pgErrorCode,
  pgErrorConstraint,
} from '../db/pg-errors.js';
import type { CreateTaskLabelDto } from './dto/create-task-label.dto.js';

@Injectable()
export class TasksService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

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

  async findAll({
    status,
    search,
    projectId,
    assignedToId,
    priority,
    labelId,
  }: GetTaskFilterDto): Promise<TaskWithLabels[]> {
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
          labelId
            ? exists(
                this.db
                  .select()
                  .from(taskLabels)
                  .where(
                    and(
                      eq(taskLabels.taskId, tasks.id),
                      eq(taskLabels.labelId, labelId),
                    ),
                  ),
              )
            : undefined,
        ),
      );
    
    if(allTask.length === 0) {
      return [];
    }

    // ── Naive approach (N+1 query problem) — kept for reference ──────────────
    // Without solving N+1, this loop fires 1 extra query per task to load labels:
    //   10 tasks  → 1 + 10  = 11 DB round-trips
    //   100 tasks → 1 + 100 = 101 DB round-trips
    //   1000 tasks → 1 + 1000 = 1001 DB round-trips
    // That latency adds up fast under real traffic and burns DB connections.
    //
    // const result: TaskWithLabels[] = [];
    //
    // for (let task of allTask) {
    //   const res = await this.db
    //     .select({
    //       id: projectLabels.id,
    //       name: projectLabels.name,
    //       colour: projectLabels.colour,
    //     })
    //     .from(taskLabels)
    //     .innerJoin(projectLabels, eq(taskLabels.labelId, projectLabels.id))
    //     .where(eq(taskLabels.taskId, task.id));
    //
    //   result.push({ ...task, labels: res });
    // }
    // return result;

    // ── Batched approach (always 2 queries total, no N+1) ────────────────────
    return this.attachLabels(allTask);
  }

  private async attachLabels(allTask: Task[]): Promise<TaskWithLabels[]> {
    if (allTask.length === 0) {
      return [];
    }

    const taskIds = allTask.map((task) => task.id);

    const labelRows = await this.db
      .select({
        taskId: taskLabels.taskId,
        id: projectLabels.id,
        name: projectLabels.name,
        colour: projectLabels.colour,
      })
      .from(taskLabels)
      .innerJoin(projectLabels, eq(taskLabels.labelId, projectLabels.id))
      .where(inArray(taskLabels.taskId, taskIds));

    const labelsByTaskId = new Map<string, LabelSummary[]>();
    for (const { taskId, id, name, colour } of labelRows) {
      const list = labelsByTaskId.get(taskId) ?? [];
      list.push({ id, name, colour });
      labelsByTaskId.set(taskId, list);
    }

    return allTask.map((task) => ({
      ...task,
      labels: labelsByTaskId.get(task.id) ?? [],
    }));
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

  async findTask(id: string): Promise<TaskWithLabels> {
    const [task] = await this.db.select().from(tasks).where(eq(tasks.id, id));

    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    const [taskWithLabels] = await this.attachLabels([task]);
    return taskWithLabels;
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

  async createTaskLabel(
    taskId: string,
    { labelId }: CreateTaskLabelDto,
  ): Promise<TaskLabel> {
    try {
      const { projectId } = await this.findTask(taskId);

      const labelExistsInProject = await this.db
        .select({ id: projectLabels.id })
        .from(projectLabels)
        .where(
          and(
            eq(projectLabels.projectId, projectId),
            eq(projectLabels.id, labelId),
          ),
        )
        .limit(1);
      if (!labelExistsInProject.length) {
        throw new BadRequestException(
          `labelId ${labelId} does not exist in project ${projectId}`,
        );
      }
      const [created] = await this.db
        .insert(taskLabels)
        .values({ taskId, labelId })
        .returning();
      return created;
    } catch (error) {
      const errorCode = pgErrorCode(error);

      if (errorCode === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          `Label ${labelId} is already attached to task ${taskId}`,
        );
      }

      if (errorCode === PG_FOREIGN_KEY_VIOLATION) {
        const errorConstraint = pgErrorConstraint(error);

        if (errorConstraint === PG_CONSTRAINTS.TASK_LABELS_TASK_FK) {
          throw new NotFoundException(`TaskId ${taskId} does not exist`);
        }

        if (errorConstraint === PG_CONSTRAINTS.TASK_LABELS_LABEL_FK) {
          throw new BadRequestException(`labelId ${labelId} does not exist`);
        }
      }

      throw error;
    }
  }

  async removeTaskLabel(taskId: string, labelId: string): Promise<void> {
    const res = await this.db
      .delete(taskLabels)
      .where(
        and(eq(taskLabels.taskId, taskId), eq(taskLabels.labelId, labelId)),
      )
      .returning();
    if (!res.length) {
      throw new NotFoundException(
        `Label ${labelId} is not attached to task ${taskId}`,
      );
    }
  }
}
