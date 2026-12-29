import {
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { TASK_PRIORITIES, TASK_STATUSES, type TaskStatus , type TaskPriority} from '../../db/schema.js';

export class GetTaskFilterDto {
  @IsIn(TASK_STATUSES)
  @IsOptional()
  status?: TaskStatus;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  projectId?: string;

  @IsOptional()
  @IsString()
  @IsUUID()
  assignedToId?: string;

  @IsIn(TASK_PRIORITIES)
  @IsOptional()
  priority?: TaskPriority;

  @IsOptional()
  @IsString()
  @IsUUID()
  labelId?: string;
}
