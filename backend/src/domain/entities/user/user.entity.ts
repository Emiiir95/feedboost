import { RoleType, UserInterface } from './user.entity.interface';
import { UserToken } from '../userToken/userToken.entity';

export class User implements UserInterface {
  constructor(
    public id: string,
    public email: string,
    public password: string,
    public role: RoleType,
    public permissions: string[],
    public firstName: string,
    public lastName: string,
    public phoneNumber: string | null = null,
    public newsletter: boolean,
    public termsOfUseAcceptationDate: Date | null = null,
    public stripeCustomerId: string | null = null,
    public emailVerified: boolean,
    public billingAddress: string | null = null,
    public billingAddressComplement: string | null = null,
    public billingCity: string | null = null,
    public billingPostalCode: string | null = null,
    public billingCountry: string | null = null,
    public preferredLanguage: string = '',
    public lastLoginAt: Date | null = null,
    public createdAt: Date,
    public updatedAt: Date,
    public userTokens: UserToken[],
  ) {}
}
