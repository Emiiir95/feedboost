import { vi, Mocked } from 'vitest';

import { PictureRepositoryInterface } from '@/domain/interfaces/repositories/picture.repository.interface';

export const getPictureRepositoryMock = (): Mocked<PictureRepositoryInterface> => ({
  create: vi.fn().mockResolvedValue(undefined),
  findById: vi.fn().mockResolvedValue(undefined),
  findAll: vi.fn().mockResolvedValue([]),
  delete: vi.fn().mockResolvedValue(undefined),
});
