import { Injectable, NotFoundException } from '@nestjs/common';
import type { Database } from '../db/database.js';
import { InjectDrizzle } from '@nestjs/drizzle';
import { CreateUserDto } from './dto/create-user.dto.js';
import { type User, users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import type { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async createUser({ name, email }: CreateUserDto): Promise<User> {
    const [user] = await this.db
      .insert(users)
      .values({ name, email })
      .returning();
    return user;
  }

  async findAll(): Promise<User[]> {
    const allUsers = this.db.select().from(users);
    return allUsers;
  }

  async findUser(id: string): Promise<User> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    if (!user) {
      throw new NotFoundException(`User with userId = ${id} does not exists`);
    }
    return user;
  }

  async updateUser(id: string, { name, email }: UpdateUserDto): Promise<User> {
    const changes: Partial<Pick<User, 'name' | 'email'>> = {};

    if (name !== undefined) {
      changes.name = name;
    }

    if (email !== undefined) {
      changes.email = email;
    }

    if (Object.keys(changes).length === 0) {
      return this.findUser(id);
    }

    const [user] = await this.db
      .update(users)
      .set(changes)
      .where(eq(users.id, id))
      .returning();

    if (!user) {
      throw new NotFoundException(`User with userId ${id} does not exists`);
    }
    return user;
  }

  async removeUser(id: string): Promise<void> {
    const [deleted] = await this.db
      .delete(users)
      .where(eq(users.id, id))
      .returning();
    if (!deleted) {
      throw new NotFoundException(
        `User with userId ${id} does not exist hence can not be deleted`,
      );
    }
  }
}
