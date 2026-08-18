import { faker } from '@faker-js/faker';

import { buildFactory } from '@/configuration/utils/buildFactory';

import { PictureInterface } from './picture.entity.interface';

const buildSchema = (): PictureInterface => {
  return {
    id: faker.string.uuid(),
    url: faker.image.url(),
    filename: faker.system.fileName({ extensionCount: 1 }),
    mimeType: faker.system.mimeType(),
    createdAt: faker.date.recent(),
    isPublicMedia: faker.datatype.boolean(),
  };
};

export const pictureFactory = (args?: Partial<PictureInterface>): PictureInterface => {
  const providedData = {
    ...args,
  };

  return buildFactory<PictureInterface>({
    ...buildSchema(),
  })({
    ...providedData,
  });
};
