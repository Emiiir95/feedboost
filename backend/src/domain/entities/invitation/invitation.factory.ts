import { faker } from '@faker-js/faker';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { buildFactory } from '@/configuration/utils/buildFactory';

import { InvitationInterface } from './invitation.entity.interface';

const buildSchema = (): InvitationInterface => {
  const now = faker.date.recent();

  return {
    id: faker.string.uuid(),
    email: faker.internet.email().toLowerCase(),
    role: RoleType.ADMIN,
    createdAt: now,
    updatedAt: now,
  };
};

export const invitationFactory = (args?: Partial<InvitationInterface>): InvitationInterface => {
  return buildFactory<InvitationInterface>({
    ...buildSchema(),
  })({
    ...args,
    ...(args?.email ? { email: args.email.trim().toLowerCase() } : {}),
  });
};
