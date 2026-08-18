import { describe, beforeEach, vi, expect, it } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { AppError } from '@/application/errors/app.error';
import { userFactory } from '@/domain/entities/user/user.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getUserRepositoryMock } from '@/adapters/repositories/userRepository/user.repository.mock';

import { GetAllUsersUseCase } from './getAllUsers.useCase';

describe('GetAllUsersUseCase', () => {
  const loggerServiceMock = getLoggerMock();
  let userRepositoryMock: ReturnType<typeof getUserRepositoryMock>;
  let getAllUsersUseCase: GetAllUsersUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    userRepositoryMock = getUserRepositoryMock();
    getAllUsersUseCase = new GetAllUsersUseCase(userRepositoryMock, loggerServiceMock);
  });

  it('should successfully return all users when current user is admin', async () => {
    const currentUser = userFactory({ role: RoleType.ADMIN });
    const users = [userFactory(), userFactory(), userFactory()];

    userRepositoryMock.findAll.mockResolvedValue(users);
    userRepositoryMock.countFindAll.mockResolvedValue(3);

    const result = await getAllUsersUseCase.executeGetAllUsers({ currentUser });

    const expectedParams = {
      role: undefined,
      limit: undefined,
      offset: undefined,
      sortBy: undefined,
      sortOrder: undefined,
      search: undefined,
    };
    expect(userRepositoryMock.findAll).toHaveBeenCalledWith(expectedParams);
    expect(userRepositoryMock.countFindAll).toHaveBeenCalledWith(expectedParams);
    expect(result.users).toEqual(users);
    expect(result.totalCount).toBe(3);
    expect(loggerServiceMock.debug).toHaveBeenCalledWith('Users retrieved', { count: 3, totalCount: 3 });
  });

  it('should pass filter params to repository', async () => {
    const currentUser = userFactory({ role: RoleType.ADMIN });

    userRepositoryMock.findAll.mockResolvedValue([]);
    userRepositoryMock.countFindAll.mockResolvedValue(0);

    await getAllUsersUseCase.executeGetAllUsers({
      currentUser,
      role: [RoleType.ADMIN],
      limit: 10,
      offset: 20,
      sortBy: 'email',
      sortOrder: 'ASC',
      search: 'john',
    });

    const expectedParams = {
      role: [RoleType.ADMIN],
      limit: 10,
      offset: 20,
      sortBy: 'email',
      sortOrder: 'ASC',
      search: 'john',
    };
    expect(userRepositoryMock.findAll).toHaveBeenCalledWith(expectedParams);
    expect(userRepositoryMock.countFindAll).toHaveBeenCalledWith(expectedParams);
  });

  it('should throw error if current user is not an admin', async () => {
    const regularUser = userFactory({ role: RoleType.USER });

    await expect(getAllUsersUseCase.executeGetAllUsers({ currentUser: regularUser })).rejects.toThrow(AppError);

    await expect(getAllUsersUseCase.executeGetAllUsers({ currentUser: regularUser })).rejects.toMatchObject({
      code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
      message: 'User not allowed to access users list',
    });

    expect(userRepositoryMock.findAll).not.toHaveBeenCalled();
  });

  it('should throw error if current user is undefined', async () => {
    await expect(getAllUsersUseCase.executeGetAllUsers({ currentUser: undefined })).rejects.toThrow(AppError);

    await expect(getAllUsersUseCase.executeGetAllUsers({ currentUser: undefined })).rejects.toMatchObject({
      code: AppErrorCodes.FORBIDDEN_NOT_ALLOWED,
      message: 'User not allowed to access users list',
    });

    expect(userRepositoryMock.findAll).not.toHaveBeenCalled();
  });

  it('should throw error if repository findAll fails', async () => {
    const currentUser = userFactory({ role: RoleType.ADMIN });

    userRepositoryMock.findAll.mockRejectedValue(new Error('Database error'));

    await expect(getAllUsersUseCase.executeGetAllUsers({ currentUser })).rejects.toThrow('Database error');

    expect(userRepositoryMock.findAll).toHaveBeenCalledTimes(1);
    expect(loggerServiceMock.debug).not.toHaveBeenCalled();
  });
});
