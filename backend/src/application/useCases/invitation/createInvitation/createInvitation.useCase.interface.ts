import { RoleType } from '@/domain/entities/user/user.entity.interface';

export interface CreateInvitationInputInterface {
  email: string;
  role?: RoleType;
}

export interface CreateInvitationUseCaseInterface {
  executeCreateInvitation(input: CreateInvitationInputInterface): Promise<void>;
}
