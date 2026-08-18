import { faker } from '@faker-js/faker';

import { buildFactory } from '@/configuration/utils/buildFactory';

import { EditorialInterface } from './editorial.entity.interface';

const buildSchema = (): EditorialInterface => {
  return {
    page: faker.lorem.slug(),
    lang: faker.string.alpha(2),
    keys: {
      title: faker.lorem.sentence(),
      subtitle: faker.lorem.sentence(),
      description: faker.lorem.paragraph(),
      mission: faker.lorem.paragraph(),
    },
    createdAt: faker.date.recent(),
    updatedAt: faker.date.recent(),
  };
};

export const editorialFactory = (args?: Partial<EditorialInterface>): EditorialInterface => {
  const providedData = {
    ...args,
  };

  return buildFactory<EditorialInterface>({
    ...buildSchema(),
  })({
    ...providedData,
  });
};
