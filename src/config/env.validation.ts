import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

// 1. The rules: what settings Fineday needs, and what they must looks like
export class EnvironmentVariables {
  @IsNotEmpty()
  @IsString()
  @Matches(/^postgres(ql)?:\/\//, {
    message: 'DATABASE_URL must start with postgres:// or postgresql://',
  })
  DATABASE_URL: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsNotEmpty()
  @IsString()
  @MinLength(32, {
    message: 'JWT_SECRET must be at least 32 characters long',
  })
  JWT_SECRET: string;

  @IsOptional()
  @IsInt()
  @Min(60, {
    message: 'JWT_EXPIRES_IN_SECONDS must be at least 60 seconds (1 minute)',
  })
  @Max(86400, {
    message: 'JWT_EXPIRES_IN_SECONDS must be at most 86400 seconds (24 hours)',
  })
  JWT_EXPIRES_IN_SECONDS: number = 900; // default to 15 minutes
}

// 2. The check: ConfigModule calls this once, at startup
export function validate(
  config: Record<string, unknown>,
): EnvironmentVariables {
  // a) turn the plain object of strings into an EnvironmentVariables instance
  const env = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  //   b) Run the decorators' rule
  const errors = validateSync(env);

  //   c) Any broken rule->stop the app
  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  //   d) everything okay => these typed values go into ConfigService
  return env;
}
