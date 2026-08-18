import { UserInterface } from '@/domain/entities/user/user.entity.interface';

export interface ExecuteRemoveAdminRightsOptions {
  currentUser?: UserInterface;
  userId: string;
}

export interface RemoveAdminRightsUseCaseInterface {
  executeRemoveAdminRights: (options: ExecuteRemoveAdminRightsOptions) => Promise<void>;
}
