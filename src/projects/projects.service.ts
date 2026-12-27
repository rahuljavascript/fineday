import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Database } from '../db/database.js';
import { type Project, projectMembers, projects } from '../db/schema.js';
import type { CreateProjectDto } from './dto/create-project.dto.js';
import { eq } from 'drizzle-orm';
import { PG_FOREIGN_KEY_VIOLATION, pgErrorCode } from '../db/pg-errors.js';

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
          `User with userId ${creatorId} does not exists`,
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
        `Project with projectId ${id} does not exists`,
      );
    }
    return project;
  }
}
