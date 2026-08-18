import { UserInterface } from '@/domain/entities/user/user.entity.interface';
import { FindAllUsersParamsInterface } from '@/domain/interfaces/repositories/user.repository.interface';

export interface ExecuteGetAllUsersOptions extends FindAllUsersParamsInterface {
  currentUser?: UserInterface;
}

export interface ExecuteGetAllUsersResultInterface {
  users: UserInterface[];
  totalCount: number;
}

export interface GetAllUsersUseCaseInterface {
  executeGetAllUsers: (options: ExecuteGetAllUsersOptions) => Promise<ExecuteGetAllUsersResultInterface>;
}
