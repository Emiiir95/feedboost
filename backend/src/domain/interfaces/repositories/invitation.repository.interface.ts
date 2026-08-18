import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';

export interface InvitationRepositoryInterface {
  findByEmail: (email: string) => Promise<InvitationInterface | null>;
  findById: (id: string) => Promise<InvitationInterface | null>;
  create: (invitation: InvitationInterface) => Promise<void>;
  findAll: () => Promise<InvitationInterface[]>;
  delete: (id: string) => Promise<void>;
}

export const InvitationRepositoryErrorCodes = {
  INVITATION_ALREADY_EXISTS: 'INVITATION_ALREADY_EXISTS',
} as const;
