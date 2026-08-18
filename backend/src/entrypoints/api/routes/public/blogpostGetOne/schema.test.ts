import { describe } from 'vitest';

import { blogpostFactory } from '@/domain/entities/blogpost/blogpost.factory';
import { BlogpostSerializer } from '@/entrypoints/api/serializers/blogpost.serializer';
import { testZodSchemaWithValidData, testZodSchemaValidationRules } from '@/infrastructure/helpers/testSchema.helper';

import { getBlogpostSchema } from './schema';

const VALID_PARAMS = {
  idOrSlug: '123e4567-e89b-12d3-a456-426614174000',
};

const VALID_RESPONSE = {
  blogpost: BlogpostSerializer.serialize(blogpostFactory()),
};

describe('getBlogpostSchema.params', () => {
  testZodSchemaWithValidData(getBlogpostSchema.params, VALID_PARAMS, {
    describeName: 'getBlogpostSchema.params validation',
  });

  testZodSchemaValidationRules(getBlogpostSchema.params, VALID_PARAMS, [
    { type: 'required', field: 'idOrSlug' },
    { type: 'min', field: 'idOrSlug', value: 1 },
  ]);
});

describe('getBlogpostSchema.response', () => {
  testZodSchemaWithValidData(getBlogpostSchema.response, VALID_RESPONSE, {
    describeName: 'getBlogpostSchema.response validation',
  });
});
