import {
  IsString,
  IsOptional,
  MaxLength,
  IsEnum,
  ValidateIf,
  MinDate,
  IsNotEmpty,
} from 'class-validator';
import { TaskStatus, TaskPriority } from '../entities/task.entity';
import { Type } from 'class-transformer';

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  title?: string;

  @IsOptional()
  @IsString()
  assign_to?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @Type(() => Date)
  @MinDate(new Date(), {
    message: 'due_date must be a future date',
  })
  due_date?: Date;

  @IsOptional()
  @IsString()
  @ValidateIf((obj: UpdateTaskDto) => obj.status === TaskStatus.PROBLEM)
  @IsNotEmpty({
    message: 'problem_desc is required when status is PROBLEM',
  })
  problem_desc?: string;
}
