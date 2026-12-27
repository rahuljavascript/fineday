import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ProjectsService } from './projects.service.js';
import type { Project } from '../db/schema.js';
import { CreateProjectDto } from './dto/create-project.dto.js';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectService: ProjectsService) {}

  @Get()
  findAll(): Promise<Project[]> {
    return this.projectService.findAll();
  }

  @Post()
  createProject(@Body() body: CreateProjectDto): Promise<Project> {
    return this.projectService.createProject(body);
  }

  @Get(':id')
  findProject(@Param('id', ParseUUIDPipe) id: string): Promise<Project> {
    return this.projectService.findProject(id);
  }
}
