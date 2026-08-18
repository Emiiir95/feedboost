import { InvitationInterface } from './invitation.entity.interface';
import { RoleType } from '../user/user.entity.interface';

export class Invitation implements InvitationInterface {
  constructor(
    public id: string,
    public email: string,
    public role: RoleType,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}
}
