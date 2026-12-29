import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional } from 'class-validator';
import { CreateTaskDto } from './create-task.dto.js';
import { TASK_STATUSES, type TaskStatus } from '../../db/schema.js';

export class UpdateTaskDto extends PartialType(
  OmitType(CreateTaskDto, ['projectId']),
) {
  @IsOptional()
  @IsIn(TASK_STATUSES)
  status?: TaskStatus;
}
