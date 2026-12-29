import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { GetTaskFilterDto } from './dto/get-task-filter.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { TasksService } from './tasks.service.js';
import type { Task, TaskLabel, TaskWithLabels } from '../db/schema.js';
import { CreateTaskLabelDto } from './dto/create-task-label.dto.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly taskService: TasksService) {}

  @Get()
  findAll(@Query() taskFilter: GetTaskFilterDto): Promise<TaskWithLabels[]> {
    return this.taskService.findAll(taskFilter);
  }

  @Post()
  createTask(@Body() body: CreateTaskDto): Promise<Task> {
    return this.taskService.createTask(body);
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<TaskWithLabels> {
    return this.taskService.findTaskWithLabels(id);
  }

  @Patch(':id')
  updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateTaskDto,
  ): Promise<Task> {
    return this.taskService.updateTask(id, body);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  removeTask(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.taskService.removeTask(id);
  }

  @Post(':taskId/labels')
  createTaskLabel(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Body() body: CreateTaskLabelDto,
  ): Promise<TaskLabel> {
    return this.taskService.createTaskLabel(taskId, body);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':taskId/labels/:labelId')
  removeTaskLabel(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Param('labelId', ParseUUIDPipe) labelId: string,
  ): Promise<void> {
    return this.taskService.removeTaskLabel(taskId, labelId);
  }
}
