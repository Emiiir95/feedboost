import { vi, Mocked } from 'vitest';

import { GetAllUsersUseCaseInterface } from './getAllUsers.useCase.interface';

export const getGetAllUsersUseCaseMock = (): Mocked<GetAllUsersUseCaseInterface> => ({
  executeGetAllUsers: vi.fn().mockResolvedValue({ users: [], totalCount: 0 }),
});
