import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

export interface InvitationSerializedInterface {
  id: string;
  email: string;
  role: RoleType;
  createdAt: Date;
  updatedAt: Date;
}

export class InvitationSerializer {
  static serialize(invitation: InvitationInterface): InvitationSerializedInterface {
    return {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      createdAt: invitation.createdAt,
      updatedAt: invitation.updatedAt,
    };
  }
}
