import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { GetTaskFilterDto } from './dto/get-task-filter.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import type { Task } from './task.model.js';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly taskService: TasksService) {}

  @Get()
  findAll(@Query() taskFilter: GetTaskFilterDto): Task[] {
    return this.taskService.findAll(taskFilter);
  }

  @Post()
  createTask(@Body() body: CreateTaskDto): Task {
    return this.taskService.createTask(body);
  }

  @Get(':id')
  findById(@Param('id') id: string): Task {
    return this.taskService.findTask(id);
  }

  @Patch(':id')
  updateTask(@Param('id') id: string, @Body() body: UpdateTaskDto): Task {
    return this.taskService.updateTask(id, body);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  removeTask(@Param('id') id: string) {
    return this.taskService.removeTask(id);
  }
}
