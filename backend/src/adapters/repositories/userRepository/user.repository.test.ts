import { describe, beforeAll, it, expect, beforeEach } from 'vitest';

import { RoleType } from '@/domain/entities/user/user.entity.interface';
import { UserRepositoryInterface } from '@/domain/interfaces/repositories/user.repository.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { testDbService } from '@/configuration/tests/vitest.containers.setup';
import { userFactory } from '@/domain/entities/user/user.factory';

describe('User Repository', () => {
  let userRepository: UserRepositoryInterface;

  beforeAll(() => {
    userRepository = mainContainer.get<UserRepositoryInterface>(TYPES.UserRepository);
  });

  beforeEach(async () => {
    await testDbService.clear();
  });

  describe('findByEmail', () => {
    it('should return a user by email', async () => {
      const mainUser = userFactory();
      await Promise.all([
        testDbService.persistUser(mainUser),
        testDbService.persistUser(userFactory()),
        testDbService.persistUser(userFactory()),
      ]);

      const dbUser = await userRepository.findByEmail(mainUser.email);

      expect(dbUser?.id).toEqual(mainUser.id);
    });
    it('should return user even if email has not the same case', async () => {
      const email = 'user@example.com';
      const emailWithDifferentCase = 'User@ExamplE.Com';
      const user = userFactory({ email });
      await Promise.all([
        testDbService.persistUser(user),
        testDbService.persistUser(userFactory()),
        testDbService.persistUser(userFactory()),
      ]);

      const dbUser = await userRepository.findByEmail(emailWithDifferentCase);

      expect(dbUser?.id).toEqual(user.id);
    });
    it('should return null if user not found', async () => {
      const user = userFactory();
      await testDbService.persistUser(user);

      const dbUser = await userRepository.findByEmail('not-found-email');

      expect(dbUser).toBeNull();
    });
  });
  describe('updateOne', () => {
    it('should update a user', async () => {
      const user = userFactory({ password: 'old-password' });
      await testDbService.persistUser(user);

      await userRepository.updateOne(user.id, { password: 'new-password' });

      const dbUser = await testDbService.getUser(user.id);

      expect(dbUser).toBeDefined();
      expect(dbUser?.password).toBe('new-password');
    });
  });
  describe('findById', () => {
    it('should return a user by id', async () => {
      const user = userFactory();
      await testDbService.persistUser(user);

      const dbUser = await userRepository.findById(user.id);

      expect(dbUser).toBeDefined();
      expect(dbUser?.id).toEqual(user.id);
    });
    it('should return undefined if user not found', async () => {
      const user = userFactory();
      const dbUser = await userRepository.findById(user.id);

      expect(dbUser).toBeNull();
    });
  });
  describe('create', () => {
    it('should create a user', async () => {
      const user = userFactory();

      await userRepository.create(user);

      const dbUser = await testDbService.getUser(user.id);
      expect(dbUser).toBeDefined();
      expect(dbUser?.id).toEqual(user.id);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const user = userFactory();
      await testDbService.persistUser(user);

      const users = await userRepository.findAll();

      expect(users).toHaveLength(1);
      expect(users[0].id).toEqual(user.id);
    });

    it('should return empty array if no users found', async () => {
      const users = await userRepository.findAll();

      expect(users).toEqual([]);
    });

    it('should filter by role when role=ADMIN', async () => {
      const adminUser = userFactory({ role: RoleType.ADMIN });
      const standardUser = userFactory({ role: RoleType.USER });
      await Promise.all([testDbService.persistUser(adminUser), testDbService.persistUser(standardUser)]);

      const users = await userRepository.findAll({ role: [RoleType.ADMIN] });

      expect(users).toHaveLength(1);
      expect(users[0].id).toEqual(adminUser.id);
    });

    it('should filter by role when role=USER', async () => {
      const adminUser = userFactory({ role: RoleType.ADMIN });
      const standardUser = userFactory({ role: RoleType.USER });
      await Promise.all([testDbService.persistUser(adminUser), testDbService.persistUser(standardUser)]);

      const users = await userRepository.findAll({ role: [RoleType.USER] });

      expect(users).toHaveLength(1);
      expect(users[0].id).toEqual(standardUser.id);
    });

    it('should paginate with limit and offset', async () => {
      const allUsers = [userFactory(), userFactory(), userFactory()];
      await Promise.all(allUsers.map((u) => testDbService.persistUser(u)));

      const users = await userRepository.findAll({ limit: 2, offset: 0 });

      expect(users).toHaveLength(2);
    });

    it('should skip users with offset', async () => {
      const allUsers = [userFactory(), userFactory(), userFactory()];
      await Promise.all(allUsers.map((u) => testDbService.persistUser(u)));

      const users = await userRepository.findAll({ limit: 2, offset: 2 });

      expect(users).toHaveLength(1);
    });

    it('should sort by sortBy and sortOrder', async () => {
      const userA = userFactory({ email: 'aaa@test.com' });
      const userB = userFactory({ email: 'bbb@test.com' });
      await Promise.all([testDbService.persistUser(userB), testDbService.persistUser(userA)]);

      const usersAsc = await userRepository.findAll({ sortBy: 'email', sortOrder: 'ASC' });

      expect(usersAsc[0].email).toBe('aaa@test.com');
      expect(usersAsc[1].email).toBe('bbb@test.com');

      const usersDesc = await userRepository.findAll({ sortBy: 'email', sortOrder: 'DESC' });

      expect(usersDesc[0].email).toBe('bbb@test.com');
      expect(usersDesc[1].email).toBe('aaa@test.com');
    });

    it('should search in email, firstName, lastName', async () => {
      const userMatch1 = userFactory({ email: 'john@example.com', firstName: 'Jane', lastName: 'Doe' });
      const userMatch2 = userFactory({ email: 'jane@test.com', firstName: 'John', lastName: 'Smith' });
      const userMatch3 = userFactory({ email: 'test@test.com', firstName: 'Test', lastName: 'Johnson' });
      const userNoMatch = userFactory({ email: 'other@test.com', firstName: 'Other', lastName: 'User' });
      await Promise.all([
        testDbService.persistUser(userMatch1),
        testDbService.persistUser(userMatch2),
        testDbService.persistUser(userMatch3),
        testDbService.persistUser(userNoMatch),
      ]);

      const users = await userRepository.findAll({ search: 'john' });

      expect(users).toHaveLength(3);
    });

    it('should combine filters', async () => {
      const adminMatch = userFactory({ role: RoleType.ADMIN, email: 'admin@test.com' });
      const adminNoMatch = userFactory({ role: RoleType.ADMIN, email: 'other@test.com' });
      const userMatch = userFactory({ role: RoleType.USER, email: 'admin-like@test.com' });
      await Promise.all([
        testDbService.persistUser(adminMatch),
        testDbService.persistUser(adminNoMatch),
        testDbService.persistUser(userMatch),
      ]);

      const users = await userRepository.findAll({ role: [RoleType.ADMIN], search: 'admin' });

      expect(users).toHaveLength(1);
      expect(users[0].id).toEqual(adminMatch.id);
    });
  });

  describe('countFindAll', () => {
    it('should return total count of users', async () => {
      const allUsers = [userFactory(), userFactory(), userFactory()];
      await Promise.all(allUsers.map((u) => testDbService.persistUser(u)));

      const count = await userRepository.countFindAll();

      expect(count).toBe(3);
    });

    it('should return 0 if no users found', async () => {
      const count = await userRepository.countFindAll();

      expect(count).toBe(0);
    });

    it('should count with filters applied', async () => {
      const adminUser = userFactory({ role: RoleType.ADMIN });
      const standardUser1 = userFactory({ role: RoleType.USER });
      const standardUser2 = userFactory({ role: RoleType.USER });
      await Promise.all([
        testDbService.persistUser(adminUser),
        testDbService.persistUser(standardUser1),
        testDbService.persistUser(standardUser2),
      ]);

      const adminCount = await userRepository.countFindAll({ role: [RoleType.ADMIN] });
      const userCount = await userRepository.countFindAll({ role: [RoleType.USER] });

      expect(adminCount).toBe(1);
      expect(userCount).toBe(2);
    });

    it('should count with search filter', async () => {
      const userMatch = userFactory({ email: 'john@test.com' });
      const userNoMatch = userFactory({ email: 'other@test.com' });
      await Promise.all([testDbService.persistUser(userMatch), testDbService.persistUser(userNoMatch)]);

      const count = await userRepository.countFindAll({ search: 'john' });

      expect(count).toBe(1);
    });

    it('should count ignoring pagination params', async () => {
      const allUsers = [userFactory(), userFactory(), userFactory()];
      await Promise.all(allUsers.map((u) => testDbService.persistUser(u)));

      // countFindAll should return total count regardless of limit/offset
      const count = await userRepository.countFindAll({ limit: 1, offset: 0 });

      expect(count).toBe(3);
    });
  });
});
