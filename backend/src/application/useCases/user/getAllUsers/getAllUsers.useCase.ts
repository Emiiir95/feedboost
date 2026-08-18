import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { UserRepositoryInterface } from '@/domain/interfaces/repositories/user.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import {
  GetAllUsersUseCaseInterface,
  ExecuteGetAllUsersOptions,
  ExecuteGetAllUsersResultInterface,
} from './getAllUsers.useCase.interface';

@injectable()
export class GetAllUsersUseCase implements GetAllUsersUseCaseInterface {
  constructor(
    @inject(TYPES.UserRepository) private userRepository: UserRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeGetAllUsers(options: ExecuteGetAllUsersOptions): Promise<ExecuteGetAllUsersResultInterface> {
    const { currentUser, role, limit, offset, sortBy, sortOrder, search } = options;

    if (!currentUser || currentUser.role !== RoleType.ADMIN) {
      throw new AppError({
        code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
        message: 'User not allowed to access users list',
      });
    }

    const findAllParams = { role, limit, offset, sortBy, sortOrder, search };

    const [users, totalCount] = await Promise.all([
      this.userRepository.findAll(findAllParams),
      this.userRepository.countFindAll(findAllParams),
    ]);

    this.loggerService.debug('Users retrieved', { count: users.length, totalCount });

    return { users, totalCount };
  }
}
