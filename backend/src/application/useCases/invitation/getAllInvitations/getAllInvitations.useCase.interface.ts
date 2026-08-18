import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';

export interface GetAllInvitationsUseCaseInterface {
  executeGetAllInvitations(): Promise<InvitationInterface[]>;
}
