import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { DeleteInvitationUseCaseInterface } from './deleteInvitation.useCase.interface';

@injectable()
export class DeleteInvitationUseCase implements DeleteInvitationUseCaseInterface {
  constructor(
    @inject(TYPES.InvitationRepository) private invitationRepository: InvitationRepositoryInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async executeDeleteInvitation(id: string): Promise<void> {
    this.logger.debug('Deleting invitation', { id });

    const invitation = await this.invitationRepository.findById(id);
    if (!invitation) {
      throw new AppError({
        code: AppErrorCodes.NOT_FOUND_INVITATION,
        message: 'Invitation not found',
        privateContext: { id },
      });
    }

    try {
      await this.invitationRepository.delete(id);
    } catch (error) {
      this.logger.error('Error deleting invitation', { error });
      throw new AppError({
        code: AppErrorCodes.INTERNAL_SERVER_ERROR_INVITATION_DELETE,
        message: 'Error deleting invitation',
        error,
      });
    }

    this.logger.debug('Invitation deleted', { invitationId: id });
  }
}
