import { EntitySchema } from 'typeorm';

import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

export const InvitationSchema = new EntitySchema<InvitationInterface>({
  name: 'invitation',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    email: {
      type: 'varchar',
      length: '255',
      unique: true,
      nullable: false,
    },
    role: {
      type: 'enum',
      enum: RoleType,
      nullable: false,
      default: RoleType.ADMIN,
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamp with time zone',
      createDate: true,
    },
    updatedAt: {
      name: 'updated_at',
      type: 'timestamp with time zone',
      updateDate: true,
    },
  },
});
