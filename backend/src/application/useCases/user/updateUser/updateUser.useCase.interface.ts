import { UserInterface, RoleType } from '@/domain/entities/user/user.entity.interface';

export interface UpdateUserDataInterface {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string | null;
  role?: RoleType;
  permissions?: string[];
  newsletter?: boolean;
  billingAddress?: string | null;
  billingAddressComplement?: string | null;
  billingCity?: string | null;
  billingPostalCode?: string | null;
  billingCountry?: string | null;
}

export interface ExecuteUpdateUserOptions {
  currentUser?: UserInterface;
  userId: string;
  data: UpdateUserDataInterface;
}

export interface UpdateUserUseCaseInterface {
  executeUpdateUser: (options: ExecuteUpdateUserOptions) => Promise<UserInterface>;
}
