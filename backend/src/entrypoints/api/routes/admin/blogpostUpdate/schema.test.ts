import { describe, it, expect } from 'vitest';

import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { testZodSchemaWithValidData, testZodSchemaValidationRules } from '@/infrastructure/helpers/testSchema.helper';

import { blogpostUpdateSchema } from './schema';

const VALID_PARAMS = {
  id: '123e4567-e89b-12d3-a456-426614174000',
};

const VALID_BODY: Partial<Omit<BlogpostInterface, 'id' | 'createdAt' | 'updatedAt'>> = {
  title: 'Updated Blogpost Title',
  extract: 'This is an updated extract for the blogpost',
  content: 'This is the updated main content of the blogpost',
  status: BlogpostStatus.DRAFT,
};

describe('blogpostUpdateSchema.params', () => {
  testZodSchemaWithValidData(blogpostUpdateSchema.params, VALID_PARAMS, {
    describeName: 'blogpostUpdateSchema.params validation',
  });

  testZodSchemaValidationRules(blogpostUpdateSchema.params, VALID_PARAMS, [{ type: 'required', field: 'id' }]);

  it('should reject invalid UUID format', () => {
    const result = blogpostUpdateSchema.params.safeParse({
      id: 'invalid-uuid',
    });
    expect(result.success).toBe(false);
  });
});

describe('blogpostUpdateSchema.body', () => {
  testZodSchemaWithValidData(blogpostUpdateSchema.body, VALID_BODY, {
    describeName: 'blogpostUpdateSchema.body validation',
  });

  it('should accept empty body (all fields optional)', () => {
    const result = blogpostUpdateSchema.body.safeParse({});
    expect(result.success).toBe(true);
  });

  it('should accept partial updates', () => {
    const partialUpdate = {
      title: 'Only title updated',
    };
    const result = blogpostUpdateSchema.body.safeParse(partialUpdate);
    expect(result.success).toBe(true);
  });
});
