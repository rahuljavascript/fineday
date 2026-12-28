import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../db/database.js';
import {
  type Project,
  type ProjectLabel,
  projectLabels,
  type ProjectMember,
  projectMembers,
  projects,
  type User,
  users,
} from '../db/schema.js';
import type { CreateProjectDto } from './dto/create-project.dto.js';
import { and, asc, eq } from 'drizzle-orm';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
  pgErrorCode,
  pgErrorConstraint,
} from '../db/pg-errors.js';
import type { AddMemberDto } from './dto/add-member.dto.js';
import type { CreateLabelDto } from './dto/create-label.dto.js';

@Injectable()
export class ProjectsService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async findAll(): Promise<Project[]> {
    return await this.db.select().from(projects);
  }

  async createProject({
    name,
    description,
    creatorId,
  }: CreateProjectDto): Promise<Project> {
    try {
      return await this.db.transaction(async (tx) => {
        const [project] = await tx
          .insert(projects)
          .values({ name, description, creatorId })
          .returning();

        await tx.insert(projectMembers).values({
          projectId: project.id,
          userId: project.creatorId,
        });

        return project;
      });
    } catch (error) {
      if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          `User with userId ${creatorId} does not exist`,
        );
      }
      throw error;
    }
  }

  async findProject(id: string): Promise<Project> {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(eq(projects.id, id));

    if (!project) {
      throw new NotFoundException(
        `Project with projectId ${id} does not exist`,
      );
    }
    return project;
  }

  async getProjectMembers(
    projectId: string,
  ): Promise<Pick<User, 'id' | 'name' | 'email'>[]> {
    const res = await this.db
      .select({ id: users.id, name: users.name, email: users.email })
      .from(projectMembers)
      .innerJoin(users, eq(users.id, projectMembers.userId))
      .where(eq(projectMembers.projectId, projectId))
      .orderBy(asc(users.name));

    if (!res.length) {
      await this.findProject(projectId);
    }
    return res;
  }

  async addProjectMember(
    projectId: string,
    { userId }: AddMemberDto,
  ): Promise<ProjectMember> {
    try {
      const [member] = await this.db
        .insert(projectMembers)
        .values({ projectId, userId })
        .returning();

      return member;
    } catch (error) {
      if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          `User with userId ${userId} already a member of project projectId ${projectId}.`,
        );
      }

      if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
        const errorConstraint = pgErrorConstraint(error);

        if (errorConstraint === 'project_members_project_id_projects_id_fkey') {
          throw new NotFoundException(
            `Project with projectId ${projectId} does not exist`,
          );
        }

        if (errorConstraint === 'project_members_user_id_users_id_fkey') {
          throw new BadRequestException(
            `User with userId ${userId} does not exist`,
          );
        }
      }

      throw error;
    }
  }

  async removeProjectMember(projectId: string, userId: string): Promise<void> {
    const project = await this.findProject(projectId);

    if (project.creatorId === userId) {
      throw new ConflictException(`The project creator can not be removed`);
    }

    const [member] = await this.db
      .delete(projectMembers)
      .where(
        and(
          eq(projectMembers.projectId, projectId),
          eq(projectMembers.userId, userId),
        ),
      )
      .returning();

    if (!member) {
      throw new NotFoundException(
        `User with userId ${userId} is not a member of project ${projectId}`,
      );
    }
  }

  async addProjectLabel(
    projectId: string,
    { name, colour }: CreateLabelDto,
  ): Promise<ProjectLabel> {
    try {
      const [label] = await this.db
        .insert(projectLabels)
        .values({ name, colour, projectId })
        .returning();
      return label;
    } catch (error) {
      if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(`name ${name} already exist`);
      }
      if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
        throw new NotFoundException(
          `Project projectId ${projectId} does not exist`,
        );
      }
      throw error;
    }
  }

  async getProjectLabel(projectId: string): Promise<ProjectLabel[]> {
    const label = await this.db
      .select()
      .from(projectLabels)
      .where(eq(projectLabels.projectId, projectId));

    if (!label.length) {
      throw new NotFoundException(
        `Project projectId ${projectId} does not exist`,
      );
    }
    return label;
  }

  async removeProjectLabel(projectId: string, labelId: string): Promise<void> {
    const res = await this.db
      .delete(projectLabels)
      .where(
        and(
          eq(projectLabels.id, labelId),
          eq(projectLabels.projectId, projectId),
        ),
      )
      .returning();

    if (!res.length) {
      throw new NotFoundException(`label ${labelId} does not exist`);
    }
  }
}
