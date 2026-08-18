import { describe } from 'vitest';

import { testZodSchemaWithValidData } from '@/infrastructure/helpers/testSchema.helper';

import { getAllBlogpostsSchema } from './schema';

const VALID_RESPONSE = {
  blogposts: [],
  totalCount: 0,
};

describe('getAllBlogpostsSchema.response', () => {
  testZodSchemaWithValidData(getAllBlogpostsSchema.response, VALID_RESPONSE, {
    describeName: 'getAllBlogpostsSchema.response validation',
  });
});
