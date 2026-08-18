import { EntitySchema } from 'typeorm';

import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

export const BlogpostSchema = new EntitySchema<BlogpostInterface>({
  name: 'blogpost',
  tableName: 'blogpost',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    slug: {
      type: 'varchar',
      length: '500',
      nullable: false,
      unique: true,
    },
    title: {
      type: 'varchar',
      length: '255',
      nullable: false,
    },
    extract: {
      type: 'varchar',
      nullable: false,
    },
    content: {
      type: 'text',
      nullable: false,
    },
    status: {
      type: 'enum',
      enum: BlogpostStatus,
      nullable: false,
      default: BlogpostStatus.DRAFT,
    },
    imageUrl: {
      type: 'text',
      nullable: true,
    },
    videoUrl: {
      type: 'text',
      nullable: true,
    },
    lang: {
      type: 'varchar',
      length: '2',
      nullable: false,
      default: 'fr',
    },
    tags: {
      type: 'text',
      array: true,
      nullable: false,
      default: [],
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
      name: 'blogpost_status_idx',
      columns: ['status'],
    },
  ],
});
