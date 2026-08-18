/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, beforeEach, vi, expect, it } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { AppError } from '@/application/errors/app.error';
import { userFactory } from '@/domain/entities/user/user.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getUserRepositoryMock } from '@/adapters/repositories/userRepository/user.repository.mock';

import { RemoveAdminRightsUseCase } from './removeAdminRights.useCase';

describe('RemoveAdminRightsUseCase', () => {
  const loggerServiceMock = getLoggerMock();
  let userRepositoryMock: ReturnType<typeof getUserRepositoryMock>;
  let removeAdminRightsUseCase: RemoveAdminRightsUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    userRepositoryMock = getUserRepositoryMock();
    removeAdminRightsUseCase = new RemoveAdminRightsUseCase(userRepositoryMock, loggerServiceMock);
  });

  it('should successfully remove admin rights from a user', async () => {
    // Arrange
    const currentUser = userFactory({
      role: RoleType.ADMIN,
      permissions: [],
    });
    const targetUser = userFactory({
      role: RoleType.ADMIN,
      permissions: ['admin', 'editor'],
    });

    userRepositoryMock.findById = vi.fn().mockResolvedValue(targetUser);
    userRepositoryMock.updateOne = vi.fn().mockResolvedValue(undefined);

    // Act
    await removeAdminRightsUseCase.executeRemoveAdminRights({
      currentUser,
      userId: targetUser.id,
    });

    // Assert
    expect(userRepositoryMock.findById).toHaveBeenCalledWith(targetUser.id);
    expect(userRepositoryMock.updateOne).toHaveBeenCalledWith(targetUser.id, {
      role: RoleType.USER,
      permissions: [],
    });
    expect(loggerServiceMock.info).toHaveBeenCalledWith('Admin rights removed from user', {
      userId: targetUser.id,
      removedBy: currentUser.id,
    });
  });

  it('should throw error if current user is not an admin', async () => {
    // Arrange
    const regularUser = userFactory({
      role: RoleType.USER,
      permissions: [],
    });
    const targetUserId = 'f2e9ae1a-c21c-4e7f-bdb7-3acef38bfe74';

    // Act & Assert
    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser: regularUser,
        userId: targetUserId,
      }),
    ).rejects.toThrow(AppError);

    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser: regularUser,
        userId: targetUserId,
      }),
    ).rejects.toMatchObject({
      code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
      message: 'User not allowed to remove admin rights',
    });

    expect(userRepositoryMock.findById).not.toHaveBeenCalled();
    expect(userRepositoryMock.updateOne).not.toHaveBeenCalled();
  });

  it('should throw error', async () => {
    // Arrange
    const targetUserId = 'f2e9ae1a-c21c-4e7f-bdb7-3acef38bfe74';

    // Act & Assert
    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser: undefined,
        userId: targetUserId,
      }),
    ).rejects.toThrow(AppError);

    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser: undefined,
        userId: targetUserId,
      }),
    ).rejects.toMatchObject({
      code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
      message: 'User not allowed to remove admin rights',
    });

    expect(userRepositoryMock.findById).not.toHaveBeenCalled();
    expect(userRepositoryMock.updateOne).not.toHaveBeenCalled();
  });

  it('should throw error if user tries to remove their own admin rights', async () => {
    // Arrange
    const currentUser = userFactory({
      role: RoleType.ADMIN,
      permissions: [],
    });

    // Act & Assert
    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser,
        userId: currentUser.id,
      }),
    ).rejects.toThrow(AppError);

    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser,
        userId: currentUser.id,
      }),
    ).rejects.toMatchObject({
      code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
      message: 'Cannot remove your own admin rights',
    });

    expect(userRepositoryMock.findById).not.toHaveBeenCalled();
    expect(userRepositoryMock.updateOne).not.toHaveBeenCalled();
  });

  it('should throw USER_NOT_FOUND error if target user does not exist', async () => {
    // Arrange
    const currentUser = userFactory({
      role: RoleType.ADMIN,
      permissions: [],
    });
    const targetUserId = 'f2e9ae1a-c21c-4e7f-bdb7-3acef38bfe74';

    userRepositoryMock.findById = vi.fn().mockResolvedValue(null);

    // Act & Assert
    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser,
        userId: targetUserId,
      }),
    ).rejects.toThrow(AppError);

    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser,
        userId: targetUserId,
      }),
    ).rejects.toMatchObject({
      code: AppErrorCodes.NOT_FOUND_USER,
      message: 'Target user not found',
    });

    expect(userRepositoryMock.findById).toHaveBeenCalledWith(targetUserId);
    expect(userRepositoryMock.updateOne).not.toHaveBeenCalled();
  });

  it('should throw USER_NOT_FOUND error if target user is not an admin', async () => {
    // Arrange
    const currentUser = userFactory({
      role: RoleType.ADMIN,
      permissions: [],
    });
    const regularUser = userFactory({
      role: RoleType.USER,
      permissions: [],
    });

    userRepositoryMock.findById = vi.fn().mockResolvedValue(regularUser);

    // Act & Assert
    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser,
        userId: regularUser.id,
      }),
    ).rejects.toThrow(AppError);

    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser,
        userId: regularUser.id,
      }),
    ).rejects.toMatchObject({
      code: AppErrorCodes.NOT_FOUND_USER,
      message: 'User is not an admin',
    });

    expect(userRepositoryMock.findById).toHaveBeenCalledWith(regularUser.id);
    expect(userRepositoryMock.updateOne).not.toHaveBeenCalled();
  });

  it('should throw error if repository updateOne fails', async () => {
    // Arrange
    const currentUser = userFactory({
      role: RoleType.ADMIN,
      permissions: [],
    });
    const targetUser = userFactory({
      role: RoleType.ADMIN,
      permissions: ['admin'],
    });

    userRepositoryMock.findById = vi.fn().mockResolvedValue(targetUser);
    userRepositoryMock.updateOne = vi.fn().mockRejectedValue(new Error('Database error'));

    // Act & Assert
    await expect(
      removeAdminRightsUseCase.executeRemoveAdminRights({
        currentUser,
        userId: targetUser.id,
      }),
    ).rejects.toThrow('Database error');

    expect(userRepositoryMock.findById).toHaveBeenCalledWith(targetUser.id);
    expect(userRepositoryMock.updateOne).toHaveBeenCalledWith(targetUser.id, {
      role: RoleType.USER,
      permissions: [],
    });
    expect(loggerServiceMock.info).not.toHaveBeenCalled();
  });
});
