import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';

export interface GetInvitationResultInterface {
  invitation: InvitationInterface;
  userExists: boolean;
}

export interface GetInvitationUseCaseInterface {
  executeGetInvitation(id: string): Promise<GetInvitationResultInterface>;
}
