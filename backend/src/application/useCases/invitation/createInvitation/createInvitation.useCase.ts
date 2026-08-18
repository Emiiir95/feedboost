import { inject, injectable } from 'inversify';
import { v4 } from 'uuid';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';
import { RoleType } from '@/domain/entities/user/user.entity.interface';
import { MailSenderInterface } from '@/domain/interfaces/adapters/mailSender.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';
import { UserRepositoryInterface } from '@/domain/interfaces/repositories/user.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { CreateInvitationInputInterface, CreateInvitationUseCaseInterface } from './createInvitation.useCase.interface';

@injectable()
export class CreateInvitationUseCase implements CreateInvitationUseCaseInterface {
  constructor(
    @inject(TYPES.InvitationRepository) private invitationRepository: InvitationRepositoryInterface,
    @inject(TYPES.UserRepository) private userRepository: UserRepositoryInterface,
    @inject(TYPES.MailSender) private mailSender: MailSenderInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async executeCreateInvitation(input: CreateInvitationInputInterface): Promise<void> {
    const { email, role = RoleType.ADMIN } = input;
    const lowerCaseEmail = email.toLowerCase();

    // Check if user already exists and already has the target role
    const existingUser = await this.userRepository.findByEmail(lowerCaseEmail);
    if (existingUser && existingUser.role === RoleType.ADMIN) {
      throw new AppError({
        code: AppErrorCodes.CONFLICT_USER_ALREADY_ADMIN,
        message: 'User is already an admin',
        privateContext: { email: lowerCaseEmail },
      });
    }
    // If user exists but doesn't have the target role, invitation will grant it

    // Check if invitation already exists
    const existingInvitation = await this.invitationRepository.findByEmail(lowerCaseEmail);
    if (existingInvitation) {
      throw new AppError({
        code: AppErrorCodes.CONFLICT_INVITATION_EMAIL_TAKEN,
        message: 'Invitation already exists for this email',
        privateContext: { email: lowerCaseEmail },
      });
    }

    const invitationId = v4();
    const now = new Date();
    const invitation: InvitationInterface = {
      id: invitationId,
      email: lowerCaseEmail,
      role,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await this.invitationRepository.create(invitation);
    } catch (error) {
      this.logger.error('Error creating invitation', { error });
      throw new AppError({
        code: AppErrorCodes.INTERNAL_SERVER_ERROR_INVITATION_CREATE,
        message: 'Error creating invitation',
        error,
      });
    }

    try {
      await this.mailSender.sendInvitationEmail({
        email: lowerCaseEmail,
        invitationId,
      });
    } catch (error) {
      this.logger.error('Error sending invitation email', { error });
    }

    this.logger.debug('Invitation created', { invitationId, email: lowerCaseEmail });
  }
}
