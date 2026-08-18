import { faker } from '@faker-js/faker';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { AppError } from '@/application/errors/app.error';
import { invitationFactory } from '@/domain/entities/invitation/invitation.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getMailSenderMock } from '@/adapters/mailSender/mailSender.mock';
import { getInvitationRepositoryMock } from '@/adapters/repositories/invitationRepository/invitation.repository.mock';
import { getUserRepositoryMock } from '@/adapters/repositories/userRepository/user.repository.mock';

import { CreateInvitationUseCase } from './createInvitation.useCase';

describe('CreateInvitationUseCase', () => {
  const invitationRepositoryMock = getInvitationRepositoryMock();
  const userRepositoryMock = getUserRepositoryMock();
  const mailSenderMock = getMailSenderMock();
  const loggerMock = getLoggerMock();

  const createInvitationUseCase = new CreateInvitationUseCase(
    invitationRepositoryMock,
    userRepositoryMock,
    mailSenderMock,
    loggerMock,
  );

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should create an invitation for a new user', async () => {
    const email = faker.internet.email().toUpperCase();
    userRepositoryMock.findByEmail.mockResolvedValue(null);
    invitationRepositoryMock.findByEmail.mockResolvedValue(null);

    await createInvitationUseCase.executeCreateInvitation({ email });

    expect(invitationRepositoryMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        id: expect.any(String) as unknown,
        email: email.toLowerCase(),
        role: RoleType.ADMIN,
        createdAt: expect.any(Date) as unknown,
        updatedAt: expect.any(Date) as unknown,
      }),
    );
    expect(mailSenderMock.sendInvitationEmail).toHaveBeenCalledWith({
      email: email.toLowerCase(),
      invitationId: expect.any(String) as unknown,
    });
  });

  it('should create an invitation for an existing non-admin user', async () => {
    const email = faker.internet.email().toLowerCase();
    const existingUser = userFactory({ email, role: RoleType.USER });
    userRepositoryMock.findByEmail.mockResolvedValue(existingUser);
    invitationRepositoryMock.findByEmail.mockResolvedValue(null);

    await createInvitationUseCase.executeCreateInvitation({ email });

    expect(invitationRepositoryMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: email.toLowerCase(),
      }),
    );
    expect(mailSenderMock.sendInvitationEmail).toHaveBeenCalled();
  });

  it('should throw error when user is already admin', async () => {
    const email = faker.internet.email().toLowerCase();
    const adminUser = userFactory({ email, role: RoleType.ADMIN });
    userRepositoryMock.findByEmail.mockResolvedValue(adminUser);

    await expect(createInvitationUseCase.executeCreateInvitation({ email })).rejects.toThrow(AppError);

    expect(invitationRepositoryMock.create).not.toHaveBeenCalled();
    expect(mailSenderMock.sendInvitationEmail).not.toHaveBeenCalled();
  });

  it('should throw error with correct code when user is already admin', async () => {
    const email = faker.internet.email().toLowerCase();
    const adminUser = userFactory({ email, role: RoleType.ADMIN });
    userRepositoryMock.findByEmail.mockResolvedValue(adminUser);

    try {
      await createInvitationUseCase.executeCreateInvitation({ email });
      expect.fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).code).toBe(AppErrorCodes.CONFLICT_USER_ALREADY_ADMIN);
    }
  });

  it('should throw error when invitation already exists for email', async () => {
    const email = faker.internet.email().toLowerCase();
    const existingInvitation = invitationFactory({ email });
    userRepositoryMock.findByEmail.mockResolvedValue(null);
    invitationRepositoryMock.findByEmail.mockResolvedValue(existingInvitation);

    await expect(createInvitationUseCase.executeCreateInvitation({ email })).rejects.toThrow(AppError);

    expect(invitationRepositoryMock.create).not.toHaveBeenCalled();
    expect(mailSenderMock.sendInvitationEmail).not.toHaveBeenCalled();
  });
});
