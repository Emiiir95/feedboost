import { inject, injectable } from 'inversify';
import { Repository, ILike } from 'typeorm';

import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';

import { TYPES } from '@/configuration/di/types';
import { InvitationSchema } from '@/infrastructure/database/schema/invitation.schema';

@injectable()
export class InvitationRepository implements InvitationRepositoryInterface {
  private repository: Repository<InvitationInterface>;

  constructor(@inject(TYPES.ClientDatabase) clientDatabase: ClientDatabaseInterface) {
    this.repository = clientDatabase.getDataSource().getRepository(InvitationSchema);
  }

  async findById(id: string): Promise<InvitationInterface | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<InvitationInterface | null> {
    return this.repository.findOne({ where: { email: ILike(email) } });
  }

  async create(invitation: InvitationInterface): Promise<void> {
    await this.repository.save(invitation);
  }

  async findAll(): Promise<InvitationInterface[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete({ id });
  }
}
