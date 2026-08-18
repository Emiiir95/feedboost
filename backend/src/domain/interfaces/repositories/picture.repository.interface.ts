import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';

export interface FindAllOptions {
  isPublicMedia?: boolean;
}

export interface PictureRepositoryInterface {
  create(picture: Omit<PictureInterface, 'createdAt'>): Promise<void>;
  findById(id: string): Promise<PictureInterface | null>;
  findAll(options: FindAllOptions): Promise<PictureInterface[]>;
  delete(id: string): Promise<void>;
}
