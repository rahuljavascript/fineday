import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { SignUpDto } from './dto/sign-up.dto.js';
import type { SignInDto } from './dto/sign-in.dto.js';
import { PasswordService } from './password.service.js';
import { UsersService } from '../users/users.service.js';
import type { PublicUser } from '../db/schema.js';
import { randomBytes } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import type { EnvironmentVariables } from '../config/env.validation.js';
import { ConfigService } from '@nestjs/config';

export type SignInResponse = {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: PublicUser;
};

@Injectable()
export class AuthService {
  private readonly dummyHash: Promise<string>;

  constructor(
    private readonly passwordService: PasswordService,
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<EnvironmentVariables, true>,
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

  async signIn({ email, password }: SignInDto): Promise<SignInResponse> {
    const found = await this.userService.findCredentialsByEmail(email);

    const storedHash = found?.passwordHash ?? (await this.dummyHash);

    const isValid = await this.passwordService.verify(password, storedHash);

    if (!found?.passwordHash || !isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload = { sub: found.user.id, email: found.user.email };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get('JWT_EXPIRES_IN_SECONDS', {
        infer: true,
      }),
      user: found.user,
    };
  }
}
