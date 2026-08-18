import { inject, injectable } from 'inversify';
import { Repository } from 'typeorm';

import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';
import {
  FindAllOptions,
  PictureRepositoryInterface,
} from '@/domain/interfaces/repositories/picture.repository.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';

import { TYPES } from '@/configuration/di/types';
import { PictureSchema } from '@/infrastructure/database/schema/picture.schema';

@injectable()
export class PictureRepository implements PictureRepositoryInterface {
  private repository: Repository<PictureInterface>;
  constructor(@inject(TYPES.ClientDatabase) clientDatabase: ClientDatabaseInterface) {
    this.repository = clientDatabase.getDataSource().getRepository(PictureSchema);
  }

  async create(picture: Omit<PictureInterface, 'createdAt'>): Promise<void> {
    const pictureWithDate: PictureInterface = {
      ...picture,
      createdAt: new Date(),
    };
    await this.repository.save(pictureWithDate);
  }

  async findById(id: string): Promise<PictureInterface | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findAll(options: FindAllOptions): Promise<PictureInterface[]> {
    const query = this.repository.createQueryBuilder('picture');
    if (options.isPublicMedia) {
      query.where('picture.isPublicMedia = :isPublicMedia', { isPublicMedia: true });
    }
    return query.getMany();
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
