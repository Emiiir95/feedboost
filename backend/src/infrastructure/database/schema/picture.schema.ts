import { EntitySchema } from 'typeorm';

import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';

export const PictureSchema = new EntitySchema<PictureInterface>({
  name: 'picture',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    url: {
      type: 'text',
      nullable: false,
    },
    filename: {
      type: 'text',
      nullable: false,
    },
    mimeType: {
      type: 'text',
      nullable: false,
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamp with time zone',
      createDate: true,
    },
    isPublicMedia: {
      name: 'is_public_media',
      type: 'boolean',
      default: false,
    },
  },
});
