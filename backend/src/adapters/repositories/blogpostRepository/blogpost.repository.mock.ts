import { vi } from 'vitest';

import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';
import { BlogpostRepositoryInterface } from '@/domain/interfaces/repositories/blogpost.repository.interface';

export const getBlogpostRepositoryMock = (options?: {
  findAll?: BlogpostInterface[];
  countFindAll?: number;
  findById?: BlogpostInterface;
  findByIdOrSlug?: BlogpostInterface;
}): BlogpostRepositoryInterface => ({
  findAll: vi.fn().mockResolvedValue(options?.findAll || []),
  countFindAll: vi.fn().mockResolvedValue(options?.countFindAll ?? 0),
  findById: vi.fn().mockResolvedValue(options?.findById || undefined),
  findByIdOrSlug: vi.fn().mockResolvedValue(options?.findByIdOrSlug || undefined),
  create: vi.fn().mockResolvedValue(undefined),
  updateOne: vi.fn().mockResolvedValue(undefined),
  deleteOne: vi.fn().mockResolvedValue(undefined),
});
