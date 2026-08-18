import { vi, Mocked } from 'vitest';

import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';

export const getInvitationRepositoryMock = (options?: {
  findByEmail?: InvitationInterface | null;
  findById?: InvitationInterface | null;
  findAll?: InvitationInterface[];
}): Mocked<InvitationRepositoryInterface> => ({
  findByEmail: vi.fn().mockResolvedValue(options?.findByEmail ?? null),
  findById: vi.fn().mockResolvedValue(options?.findById ?? null),
  create: vi.fn().mockResolvedValue(undefined),
  findAll: vi.fn().mockResolvedValue(options?.findAll ?? []),
  delete: vi.fn().mockResolvedValue(undefined),
});
