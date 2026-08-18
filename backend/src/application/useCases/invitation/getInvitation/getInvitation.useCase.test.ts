import { faker } from '@faker-js/faker';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AppErrorCodes } from '@/application/errors/app.error.interface';

import { AppError } from '@/application/errors/app.error';
import { invitationFactory } from '@/domain/entities/invitation/invitation.factory';
import { userFactory } from '@/domain/entities/user/user.factory';

import { getLoggerMock } from '@/adapters/logger/logger.mock';
import { getInvitationRepositoryMock } from '@/adapters/repositories/invitationRepository/invitation.repository.mock';
import { getUserRepositoryMock } from '@/adapters/repositories/userRepository/user.repository.mock';

import { GetInvitationUseCase } from './getInvitation.useCase';

describe('GetInvitationUseCase', () => {
  const invitationRepositoryMock = getInvitationRepositoryMock();
  const userRepositoryMock = getUserRepositoryMock();
  const loggerMock = getLoggerMock();

  const getInvitationUseCase = new GetInvitationUseCase(invitationRepositoryMock, userRepositoryMock, loggerMock);

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should return invitation with userExists false when user does not exist', async () => {
    const invitation = invitationFactory();
    invitationRepositoryMock.findById.mockResolvedValue(invitation);
    userRepositoryMock.findByEmail.mockResolvedValue(null);

    const result = await getInvitationUseCase.executeGetInvitation(invitation.id);

    expect(result.invitation).toEqual(invitation);
    expect(result.userExists).toBe(false);
    expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(invitation.email);
  });

  it('should return invitation with userExists true when user exists', async () => {
    const email = faker.internet.email().toLowerCase();
    const invitation = invitationFactory({ email });
    const existingUser = userFactory({ email });
    invitationRepositoryMock.findById.mockResolvedValue(invitation);
    userRepositoryMock.findByEmail.mockResolvedValue(existingUser);

    const result = await getInvitationUseCase.executeGetInvitation(invitation.id);

    expect(result.invitation).toEqual(invitation);
    expect(result.userExists).toBe(true);
    expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(email);
  });

  it('should throw error when invitation not found', async () => {
    const invitationId = faker.string.uuid();
    invitationRepositoryMock.findById.mockResolvedValue(null);

    await expect(getInvitationUseCase.executeGetInvitation(invitationId)).rejects.toThrow(AppError);
  });

  it('should throw error with correct code when invitation not found', async () => {
    const invitationId = faker.string.uuid();
    invitationRepositoryMock.findById.mockResolvedValue(null);

    try {
      await getInvitationUseCase.executeGetInvitation(invitationId);
      expect.fail('Should have thrown an error');
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).code).toBe(AppErrorCodes.NOT_FOUND_INVITATION);
    }
  });
});
