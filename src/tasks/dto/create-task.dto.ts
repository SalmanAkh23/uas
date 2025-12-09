import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsEnum,
  IsDateString,
  IsOptional,
  ValidateIf,
  MinDate,
} from 'class-validator';
import { TaskStatus, TaskPriority } from '../entities/task.entity';
import { Type } from 'class-transformer';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @IsString()
  @IsNotEmpty()
  assign_to: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsEnum(TaskStatus)
  @IsNotEmpty()
  status: TaskStatus;

  @IsEnum(TaskPriority)
  @IsNotEmpty()
  priority: TaskPriority;

  @IsNotEmpty()
  @Type(() => Date)
  @MinDate(new Date(), {
    message: 'due_date must be a future date',
  })
  due_date: Date;

  @IsOptional()
  @IsString()
  @ValidateIf((obj: CreateTaskDto) => obj.status === TaskStatus.PROBLEM)
  @IsNotEmpty({
    message: 'problem_desc is required when status is PROBLEM',
  })
  problem_desc?: string;
}
