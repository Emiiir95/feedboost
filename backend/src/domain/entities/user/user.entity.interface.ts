import { UserTokenInterface } from '../userToken/userToken.entity.interface';

export enum RoleType {
  USER = 'USER',
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
}

export interface UserInterface {
  id: string;
  email: string;
  password: string;
  role: RoleType;
  permissions: string[];
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  newsletter: boolean;
  termsOfUseAcceptationDate: Date | null;
  stripeCustomerId: string | null;
  emailVerified: boolean;
  billingAddress: string | null;
  billingAddressComplement: string | null;
  billingCity: string | null;
  billingPostalCode: string | null;
  billingCountry: string | null;
  preferredLanguage: string;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  userTokens: UserTokenInterface[];
}
