import { RoleType } from '../user/user.entity.interface';

export interface InvitationInterface {
  id: string;
  email: string;
  role: RoleType;
  createdAt: Date;
  updatedAt: Date;
}
