import { inject, injectable } from 'inversify';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';
import { UserRepositoryInterface } from '@/domain/interfaces/repositories/user.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import { GetInvitationResultInterface, GetInvitationUseCaseInterface } from './getInvitation.useCase.interface';

@injectable()
export class GetInvitationUseCase implements GetInvitationUseCaseInterface {
  constructor(
    @inject(TYPES.InvitationRepository) private invitationRepository: InvitationRepositoryInterface,
    @inject(TYPES.UserRepository) private userRepository: UserRepositoryInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async executeGetInvitation(id: string): Promise<GetInvitationResultInterface> {
    this.logger.debug('Getting invitation', { id });

    const invitation = await this.invitationRepository.findById(id);
    if (!invitation) {
      throw new AppError({
        code: AppErrorCodes.NOT_FOUND_INVITATION,
        message: 'Invitation not found',
        privateContext: { id },
      });
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(invitation.email);

    return {
      invitation,
      userExists: !!existingUser,
    };
  }
}
