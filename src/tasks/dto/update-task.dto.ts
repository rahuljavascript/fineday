import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';
import { TaskStatus } from '../task.model.js';
import { CreateTaskDto } from './create-task.dto.js';

export class UpdateTaskDto extends PartialType(
  OmitType(CreateTaskDto, ['projectId']),
) {
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}
