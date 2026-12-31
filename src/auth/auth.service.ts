import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { SignUpDto } from './dto/sign-up.dto.js';
import type { SignInDto } from './dto/sign-in.dto.js';
import { PasswordService } from './password.service.js';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../db/schema.js';
import { randomBytes } from 'node:crypto';

@Injectable()
export class AuthService {
  private readonly dummyHash: Promise<string>;

  constructor(
    private readonly passwordService: PasswordService,
    private readonly userService: UsersService,
  ) {
    this.dummyHash = this.passwordService.hash(randomBytes(32).toString('hex'));
  }

  async signUp({ name, email, password }: SignUpDto): Promise<PublicUser> {
    //hash the password

    const passwordHash = await this.passwordService.hash(password);

    //createwithpassword
    const result = await this.userService.createWithPassword({
      name,
      email,
      passwordHash,
    });
    return result;
  }

  async signIn({ email, password }: SignInDto): Promise<PublicUser> {
    const found = await this.userService.findCredentialsByEmail(email);

    const storedHash = found?.passwordHash ?? (await this.dummyHash);

    const isValid = await this.passwordService.verify(password, storedHash);

    if (!found?.passwordHash || !isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return found.user;
  }
}
