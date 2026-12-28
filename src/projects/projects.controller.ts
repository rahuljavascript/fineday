import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ProjectsService } from './projects.service.js';
import type {
  Project,
  ProjectLabel,
  ProjectMember,
  User,
} from '../db/schema.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { AddMemberDto } from './dto/add-member.dto.js';
import { CreateLabelDto } from './dto/create-label.dto.js';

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

  @Get(':id/members')
  getProjectMembers(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Pick<User, 'id' | 'name' | 'email'>[]> {
    return this.projectService.getProjectMembers(id);
  }

  @Post(':id/members')
  addProjectMember(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AddMemberDto,
  ): Promise<ProjectMember> {
    return this.projectService.addProjectMember(id, body);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id/members/:userId')
  removeProjectMember(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<void> {
    return this.projectService.removeProjectMember(id, userId);
  }

  @Post(':id/labels')
  addProjectLabel(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CreateLabelDto,
  ): Promise<ProjectLabel> {
    return this.projectService.addProjectLabel(id, body);
  }

  @Get(':id/labels')
  getProjectLabel(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProjectLabel[]> {
    return this.projectService.getProjectLabel(id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id/labels/:labelId')
  removeProjectLabel(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('labelId', ParseUUIDPipe) labelId: string,
  ): Promise<void> {
    return this.projectService.removeProjectLabel(id, labelId);
  }
}
