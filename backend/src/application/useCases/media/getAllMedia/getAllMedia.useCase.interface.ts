import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';

export interface GetAllMediaUseCaseInterface {
  executeGetAllMedia(): Promise<PictureInterface[]>;
}
