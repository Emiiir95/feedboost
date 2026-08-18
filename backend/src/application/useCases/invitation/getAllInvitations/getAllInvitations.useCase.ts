import { inject, injectable } from 'inversify';

import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';

import { TYPES } from '@/configuration/di/types';

import { GetAllInvitationsUseCaseInterface } from './getAllInvitations.useCase.interface';

@injectable()
export class GetAllInvitationsUseCase implements GetAllInvitationsUseCaseInterface {
  constructor(
    @inject(TYPES.InvitationRepository) private invitationRepository: InvitationRepositoryInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async executeGetAllInvitations(): Promise<InvitationInterface[]> {
    this.logger.debug('Getting all invitations');
    return this.invitationRepository.findAll();
  }
}
