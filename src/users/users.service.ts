import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Database } from '../db/database.js';
import { InjectDrizzle } from '@nestjs/drizzle';
import { type PublicUser, users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
  pgErrorCode,
} from '../db/pg-errors.js';

const publicUserColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  createdAt: users.createdAt,
};

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async createWithPassword({
    name,
    email,
    passwordHash,
  }: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<PublicUser> {
    try {
      const [created] = await this.db
        .insert(users)
        .values({ name, email, passwordHash })
        .returning(publicUserColumns);

      return created;
    } catch (error) {
      if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(`User exists`);
      }
      throw error;
    }
  }

  async findCredentialsByEmail(
    email: string,
  ): Promise<{ user: PublicUser; passwordHash: string | null } | undefined> {
    const [row] = await this.db
      .select({
        ...publicUserColumns,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email));

    if (!row) {
      return undefined;
    }
    const { passwordHash, ...user } = row;
    return { user, passwordHash };
  }

  async findAll(): Promise<PublicUser[]> {
    const allUsers = this.db.select(publicUserColumns).from(users);
    return allUsers;
  }

  async findUser(id: string): Promise<PublicUser> {
    const [user] = await this.db
      .select(publicUserColumns)
      .from(users)
      .where(eq(users.id, id));
    if (!user) {
      throw new NotFoundException(`User with userId = ${id} does not exist`);
    }
    return user;
  }

  async updateUser(
    id: string,
    { name, email }: UpdateUserDto,
  ): Promise<PublicUser> {
    const changes: Partial<Pick<PublicUser, 'name' | 'email'>> = {};

    if (name !== undefined) {
      changes.name = name;
    }

    if (email !== undefined) {
      changes.email = email;
    }

    if (Object.keys(changes).length === 0) {
      return this.findUser(id);
    }

    try {
      const [user] = await this.db
        .update(users)
        .set(changes)
        .where(eq(users.id, id))
        .returning(publicUserColumns);

      if (!user) {
        throw new NotFoundException(`User with userId ${id} does not exist`);
      }
      return user;
    } catch (error) {
      if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(`User with email ${email} already exists`);
      }
      throw error;
    }
  }

  async removeUser(id: string): Promise<void> {
    try {
      const [deleted] = await this.db
        .delete(users)
        .where(eq(users.id, id))
        .returning(publicUserColumns);
      if (!deleted) {
        throw new NotFoundException(
          `User with userId ${id} does not exist hence can not be deleted`,
        );
      }
    } catch (error) {
      if (pgErrorCode(error) === PG_FOREIGN_KEY_VIOLATION) {
        throw new ConflictException(
          `User with userId ${id} still owns projects. Transfer or delete them first`,
        );
      }
      throw error;
    }
  }
}
