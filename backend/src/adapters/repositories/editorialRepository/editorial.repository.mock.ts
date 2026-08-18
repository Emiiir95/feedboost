import { vi } from 'vitest';

import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';
import { EditorialRepositoryInterface } from '@/domain/interfaces/repositories/editorial.repository.interface';

export const getEditorialRepositoryMock = (options?: {
  findBy?: EditorialInterface;
  findAll?: EditorialInterface[];
  insertOrUpdate?: EditorialInterface;
}): EditorialRepositoryInterface => ({
  findBy: vi.fn().mockResolvedValue(options?.findBy || undefined),
  insertOrUpdate: vi.fn().mockResolvedValue(options?.insertOrUpdate || undefined),
});
