import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { MailSenderInterface } from '@/domain/interfaces/adapters/mailSender.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { ResendInvitationUseCaseInterface } from './resendInvitation.useCase.interface';

@injectable()
export class ResendInvitationUseCase implements ResendInvitationUseCaseInterface {
  constructor(
    @inject(TYPES.InvitationRepository) private invitationRepository: InvitationRepositoryInterface,
    @inject(TYPES.MailSender) private mailSender: MailSenderInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async executeResendInvitation(id: string): Promise<void> {
    this.logger.debug('Resending invitation', { id });

    const invitation = await this.invitationRepository.findById(id);
    if (!invitation) {
      throw new AppError({
        code: AppErrorCodes.NOT_FOUND_INVITATION,
        message: 'Invitation not found',
        privateContext: { id },
      });
    }

    try {
      await this.mailSender.sendInvitationEmail({
        email: invitation.email,
        invitationId: invitation.id,
      });
    } catch (error) {
      this.logger.error('Error resending invitation email', { error });
    }

    this.logger.debug('Invitation resent', { invitationId: invitation.id, email: invitation.email });
  }
}
