import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  ILike,
  In,
  DataSource,
} from 'typeorm';
import { Task, TaskStatus } from './entities/task.entity';
import { CreateTaskDto, UpdateTaskDto, CreateTaskBatchDto } from './dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    private dataSource: DataSource,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    // Validate problem_desc based on status
    if (createTaskDto.status !== TaskStatus.PROBLEM && createTaskDto.problem_desc) {
      throw new BadRequestException(
        'problem_desc must be empty when status is not PROBLEM',
      );
    }

    if (createTaskDto.status === TaskStatus.PROBLEM && !createTaskDto.problem_desc) {
      throw new BadRequestException(
        'problem_desc is required when status is PROBLEM',
      );
    }

    const task = this.tasksRepository.create(createTaskDto);
    return this.tasksRepository.save(task);
  }

  async createBatch(createTaskBatchDto: CreateTaskBatchDto): Promise<Task[]> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const tasks: Task[] = [];

      for (const taskDto of createTaskBatchDto.tasks) {
        // Validate problem_desc based on status
        if (taskDto.status !== TaskStatus.PROBLEM && taskDto.problem_desc) {
          throw new BadRequestException(
            'problem_desc must be empty when status is not PROBLEM',
          );
        }

        if (taskDto.status === TaskStatus.PROBLEM && !taskDto.problem_desc) {
          throw new BadRequestException(
            'problem_desc is required when status is PROBLEM',
          );
        }

        const task = queryRunner.manager.create(Task, taskDto);
        const savedTask = await queryRunner.manager.save(task);
        tasks.push(savedTask);
      }

      await queryRunner.commitTransaction();
      return tasks;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 100,
    search?: string,
    status?: TaskStatus,
    priority?: string,
  ) {
    const query = this.tasksRepository.createQueryBuilder('task');

    if (search) {
      query.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) {
      query.andWhere('task.status = :status', { status });
    }

    if (priority) {
      query.andWhere('task.priority = :priority', { priority });
    }

    const total = await query.getCount();
    const tasks = await query
      .orderBy('task.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    const totalPages = Math.ceil(total / limit);

    return {
      data: tasks,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(id);

    // Validate problem_desc based on new status (if status is being updated)
    const newStatus = updateTaskDto.status || task.status;
    if (newStatus !== TaskStatus.PROBLEM && updateTaskDto.problem_desc) {
      throw new BadRequestException(
        'problem_desc must be empty when status is not PROBLEM',
      );
    }

    if (newStatus === TaskStatus.PROBLEM && !updateTaskDto.problem_desc) {
      throw new BadRequestException(
        'problem_desc is required when status is PROBLEM',
      );
    }

    Object.assign(task, updateTaskDto);
    return this.tasksRepository.save(task);
  }

  async remove(id: string): Promise<void> {
    const task = await this.findOne(id);
    await this.tasksRepository.remove(task);
  }
}
