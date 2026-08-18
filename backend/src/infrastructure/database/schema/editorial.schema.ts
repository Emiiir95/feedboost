import { EntitySchema } from 'typeorm';

import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';

export const EditorialSchema = new EntitySchema<EditorialInterface>({
  name: 'editorial',
  columns: {
    page: {
      type: 'varchar',
      length: '100',
      primary: true,
      nullable: false,
    },
    lang: {
      type: 'varchar',
      length: '2',
      primary: true,
      nullable: false,
      default: 'fr',
    },
    keys: {
      type: 'json',
      nullable: true,
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamp with time zone',
      createDate: true,
    },
    updatedAt: {
      name: 'updated_at',
      type: 'timestamp with time zone',
      updateDate: true,
    },
  },
  indices: [
    {
      name: 'editorial_page_lang_idx',
      columns: ['page', 'lang'],
    },
  ],
  uniques: [
    {
      name: 'editorial_page_lang_unique',
      columns: ['page', 'lang'],
    },
  ],
});
