import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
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

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;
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
