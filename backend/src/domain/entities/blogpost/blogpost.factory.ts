import { faker } from '@faker-js/faker';

import { buildFactory } from '@/configuration/utils/buildFactory';

import { BlogpostInterface, BlogpostStatus } from './blogpost.entity.interface';

const buildSchema = (): BlogpostInterface => {
  return {
    id: faker.string.uuid(),
    slug: faker.lorem.slug(10),
    title: 'Actualité',
    extract: faker.lorem.sentence(),
    content: faker.lorem.paragraph(),
    status: BlogpostStatus.DRAFT,
    imageUrl: faker.image.url(),
    lang: 'FR',
    createdAt: faker.date.recent(),
    updatedAt: faker.date.recent(),
    videoUrl: faker.string.uuid(),
    tags: [],
  };
};

export const blogpostFactory = (args?: Partial<BlogpostInterface>): BlogpostInterface => {
  const providedData = {
    ...args,
  };

  return buildFactory<BlogpostInterface>({
    ...buildSchema(),
  })({
    ...providedData,
  });
};
