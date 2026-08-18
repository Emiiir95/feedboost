import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { UserRepositoryInterface } from '@/domain/interfaces/repositories/user.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import {
  ExecuteRemoveAdminRightsOptions,
  RemoveAdminRightsUseCaseInterface,
} from './removeAdminRights.useCase.interface';

@injectable()
export class RemoveAdminRightsUseCase implements RemoveAdminRightsUseCaseInterface {
  constructor(
    @inject(TYPES.UserRepository) private userRepository: UserRepositoryInterface,
    @inject(TYPES.Logger) private loggerService: LoggerInterface,
  ) {}

  async executeRemoveAdminRights({ currentUser, userId }: ExecuteRemoveAdminRightsOptions): Promise<void> {
    // Verify current user has admin rights
    if (!currentUser || currentUser.role !== RoleType.ADMIN) {
      throw new AppError({
        code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
        message: 'User not allowed to remove admin rights',
      });
    }

    // Prevent user from removing their own admin rights
    if (currentUser.id === userId) {
      throw new AppError({
        code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
        message: 'Cannot remove your own admin rights',
      });
    }

    // Check if target user exists
    const targetUser = await this.userRepository.findById(userId);
    if (!targetUser) {
      throw new AppError({
        code: AppErrorCodes.NOT_FOUND_USER,
        message: 'Target user not found',
      });
    }

    // Check if target user is actually an admin
    if (targetUser.role === RoleType.USER) {
      throw new AppError({
        code: AppErrorCodes.NOT_FOUND_USER,
        message: 'User is not an admin',
      });
    }

    // Remove admin rights
    await this.userRepository.updateOne(userId, {
      role: RoleType.USER,
      permissions: [],
    });

    this.loggerService.info('Admin rights removed from user', {
      userId,
      removedBy: currentUser.id,
    });
  }
}
