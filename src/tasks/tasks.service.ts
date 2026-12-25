import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import type { GetTaskFilterDto } from './dto/get-task-filter.dto.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import { type Task, TaskStatus } from './task.model.js';

@Injectable()
export class TasksService {
  private tasks: Task[] = [];

  findAll({ status, search }: GetTaskFilterDto): Task[] {
    let tasks = this.tasks;
    if (status) {
      tasks = tasks.filter((task) => {
        return task.status === status;
      });
    }

    if (search) {
      const searchLower = search.toLowerCase();
      tasks = tasks.filter((task) => {
        return (
          task.description?.toLowerCase().includes(searchLower) ||
          task.title.toLowerCase().includes(searchLower)
        );
      });
    }
    return tasks;
  }

  createTask({ title, description }: CreateTaskDto): Task {
    const newTask: Task = {
      id: randomUUID(),
      status: TaskStatus.OPEN,
      createdAt: new Date(),
      title: title,
      description: description,
    };
    this.tasks.push(newTask);
    return newTask;
  }

  findTask(id: string): Task {
    const foundTask: Task | undefined = this.tasks.find((task) => {
      return id === task.id;
    });

    if (!foundTask) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }
    return foundTask;
  }

  updateTask(id: string, { title, description, status }: UpdateTaskDto): Task {
    const foundTask = this.findTask(id);
    const updatedTask = {
      ...foundTask,
      title: title ?? foundTask.title,
      description: description ?? foundTask.description,
      status: status ?? foundTask.status,
    };
    this.tasks = this.tasks.map((task) => {
      if (id === task.id) {
        return updatedTask;
      }
      return task;
    });
    return updatedTask;
  }

  removeTask(id: string): void {
    this.findTask(id);
    this.tasks = this.tasks.filter((task) => {
      return task.id !== id;
    });
    return;
  }
}
