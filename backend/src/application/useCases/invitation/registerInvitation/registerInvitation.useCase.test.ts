import { faker } from '@faker-js/faker';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { AppError } from '@/application/errors/app.error';
import { invitationFactory } from '@/domain/entities/invitation/invitation.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getInvitationRepositoryMock } from '@/adapters/repositories/invitationRepository/invitation.repository.mock';
import { getUserRepositoryMock } from '@/adapters/repositories/userRepository/user.repository.mock';
import { getPasswordServiceMock } from '@/application/services/password/password.service.mock';

import { RegisterInvitationUseCase } from './registerInvitation.useCase';

describe('RegisterInvitationUseCase', () => {
  const invitationRepositoryMock = getInvitationRepositoryMock();
  const userRepositoryMock = getUserRepositoryMock();
  const passwordServiceMock = getPasswordServiceMock();
  const loggerMock = getLoggerMock();

  const registerInvitationUseCase = new RegisterInvitationUseCase(
    invitationRepositoryMock,
    userRepositoryMock,
    passwordServiceMock,
    loggerMock,
  );

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('when user does not exist (new user registration)', () => {
    it('should create a new user with admin rights', async () => {
      const email = faker.internet.email().toLowerCase();
      const invitation = invitationFactory({ email });
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const password = faker.internet.password();
      const hashedPassword = faker.string.alphanumeric(60);

      invitationRepositoryMock.findById.mockResolvedValue(invitation);
      userRepositoryMock.findByEmail.mockResolvedValue(null);
      passwordServiceMock.checkPasswordComplexity.mockReturnValue(true);
      passwordServiceMock.hashPassword.mockResolvedValue(hashedPassword);

      await registerInvitationUseCase.executeRegisterInvitation({
        invitationId: invitation.id,
        firstName,
        lastName,
        password,
        phoneNumber: null,
      });

      expect(userRepositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email,
          role: RoleType.ADMIN,
          firstName,
          lastName,
          password: hashedPassword,
          emailVerified: true,
        }),
      );
      expect(invitationRepositoryMock.delete).toHaveBeenCalledWith(invitation.id);
    });

    it('should throw error when required fields are missing for new user', async () => {
      const email = faker.internet.email().toLowerCase();
      const invitation = invitationFactory({ email });

      invitationRepositoryMock.findById.mockResolvedValue(invitation);
      userRepositoryMock.findByEmail.mockResolvedValue(null);

      await expect(
        registerInvitationUseCase.executeRegisterInvitation({
          invitationId: invitation.id,
          // Missing firstName, lastName, password
        }),
      ).rejects.toThrow(AppError);

      expect(userRepositoryMock.create).not.toHaveBeenCalled();
      expect(invitationRepositoryMock.delete).not.toHaveBeenCalled();
    });

    it('should throw error with correct code when required fields are missing', async () => {
      const email = faker.internet.email().toLowerCase();
      const invitation = invitationFactory({ email });

      invitationRepositoryMock.findById.mockResolvedValue(invitation);
      userRepositoryMock.findByEmail.mockResolvedValue(null);

      try {
        await registerInvitationUseCase.executeRegisterInvitation({
          invitationId: invitation.id,
        });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        expect((error as AppError).code).toBe(AppErrorCodes.BAD_REQUEST_INVALID_DATA);
      }
    });

    it('should throw error when password is not complex enough', async () => {
      const email = faker.internet.email().toLowerCase();
      const invitation = invitationFactory({ email });

      invitationRepositoryMock.findById.mockResolvedValue(invitation);
      userRepositoryMock.findByEmail.mockResolvedValue(null);
      passwordServiceMock.checkPasswordComplexity.mockReturnValue(false);

      await expect(
        registerInvitationUseCase.executeRegisterInvitation({
          invitationId: invitation.id,
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          password: 'weak',
          phoneNumber: null,
        }),
      ).rejects.toThrow(AppError);

      expect(userRepositoryMock.create).not.toHaveBeenCalled();
    });
  });

  describe('when user already exists (grant admin rights)', () => {
    it('should grant admin rights to existing non-admin user', async () => {
      const email = faker.internet.email().toLowerCase();
      const invitation = invitationFactory({ email });
      const existingUser = userFactory({ email, role: RoleType.USER });

      invitationRepositoryMock.findById.mockResolvedValue(invitation);
      userRepositoryMock.findByEmail.mockResolvedValue(existingUser);

      await registerInvitationUseCase.executeRegisterInvitation({
        invitationId: invitation.id,
        // No firstName, lastName, password needed for existing user
      });

      expect(userRepositoryMock.updateOne).toHaveBeenCalledWith(existingUser.id, {
        role: RoleType.ADMIN,
        updatedAt: expect.any(Date) as unknown,
      });
      expect(userRepositoryMock.create).not.toHaveBeenCalled();
      expect(invitationRepositoryMock.delete).toHaveBeenCalledWith(invitation.id);
    });

    it('should not require password or other fields for existing user', async () => {
      const email = faker.internet.email().toLowerCase();
      const invitation = invitationFactory({ email });
      const existingUser = userFactory({ email, role: RoleType.USER });

      invitationRepositoryMock.findById.mockResolvedValue(invitation);
      userRepositoryMock.findByEmail.mockResolvedValue(existingUser);

      // Only invitationId is provided - should still work
      await registerInvitationUseCase.executeRegisterInvitation({
        invitationId: invitation.id,
      });

      expect(userRepositoryMock.updateOne).toHaveBeenCalled();
      expect(passwordServiceMock.checkPasswordComplexity).not.toHaveBeenCalled();
      expect(passwordServiceMock.hashPassword).not.toHaveBeenCalled();
    });
  });

  describe('error cases', () => {
    it('should throw error when invitation not found', async () => {
      const invitationId = faker.string.uuid();
      invitationRepositoryMock.findById.mockResolvedValue(null);

      await expect(
        registerInvitationUseCase.executeRegisterInvitation({
          invitationId,
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          password: faker.internet.password(),
          phoneNumber: null,
        }),
      ).rejects.toThrow(AppError);
    });

    it('should throw error with correct code when invitation not found', async () => {
      const invitationId = faker.string.uuid();
      invitationRepositoryMock.findById.mockResolvedValue(null);

      try {
        await registerInvitationUseCase.executeRegisterInvitation({
          invitationId,
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          password: faker.internet.password(),
          phoneNumber: null,
        });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        expect((error as AppError).code).toBe(AppErrorCodes.NOT_FOUND_INVITATION);
      }
    });
  });
});
