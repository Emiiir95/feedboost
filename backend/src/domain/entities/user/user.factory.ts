import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';

import { buildFactory } from '@/configuration/utils/buildFactory';

import { RoleType, UserInterface } from './user.entity.interface';

const buildSchema = (): UserInterface => {
  const password = faker.internet.password();
  const hashedPassword = bcrypt.hashSync(password, 10);

  return {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    password: hashedPassword,
    role: faker.helpers.arrayElement([RoleType.USER, RoleType.ADMIN, RoleType.EDITOR]),
    permissions: [],
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    phoneNumber: faker.phone.number(),
    newsletter: faker.datatype.boolean(),
    termsOfUseAcceptationDate: faker.datatype.boolean() ? faker.date.recent() : null,
    stripeCustomerId: faker.datatype.boolean() ? faker.string.alphanumeric(20) : null,
    emailVerified: faker.datatype.boolean(),
    preferredLanguage: '',
    lastLoginAt: faker.datatype.boolean() ? faker.date.recent() : null,
    createdAt: faker.date.recent(),
    updatedAt: faker.date.recent(),
    userTokens: [],
    billingAddress: faker.location.streetAddress(),
    billingAddressComplement: faker.location.secondaryAddress(),
    billingCity: faker.location.city(),
    billingPostalCode: faker.location.zipCode(),
    billingCountry: faker.location.country(),
  };
};

export const userFactory = (args?: Partial<UserInterface>): UserInterface => {
  const providedData = {
    ...args,
  };

  if (args?.password) {
    providedData.password = bcrypt.hashSync(args.password, 10);
  }
  return buildFactory<UserInterface>({
    ...buildSchema(),
  })({
    ...providedData,
  });
};
