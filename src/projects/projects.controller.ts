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
import type { Project, ProjectMember, User } from '../db/schema.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { AddMemberDto } from './dto/add-member.dto.js';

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
}
