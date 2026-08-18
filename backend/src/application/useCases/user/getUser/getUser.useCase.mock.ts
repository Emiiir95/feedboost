import { vi, Mocked } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { GetUserUseCaseInterface } from './getUser.useCase.interface';

export const getUserUseCaseMock = (): Mocked<GetUserUseCaseInterface> => ({
  executeGetUser: vi.fn().mockResolvedValue({
    id: 'mock_user_id',
    email: 'mock_user@example.com',
    role: RoleType.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
});
