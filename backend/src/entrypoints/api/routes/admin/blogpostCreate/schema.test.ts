import { describe, it, expect } from 'vitest';

import { BlogpostInterface, BlogpostStatus } from '@/domain/entities/blogpost/blogpost.entity.interface';

import { testZodSchemaWithValidData, testZodSchemaValidationRules } from '@/infrastructure/helpers/testSchema.helper';

import { blogpostCreateSchema } from './schema';

const VALID_BODY: Omit<BlogpostInterface, 'id' | 'createdAt' | 'updatedAt'> = {
  slug: 'test-test',
  title: 'Test Blogpost Title',
  extract: 'This is a test extract for the blogpost',
  content: 'This is the main content of the blogpost with more details',
  imageUrl: 'https://example.com/image.jpg',
  lang: 'fr',
  tags: ['tag1', 'tag2'],
  videoUrl: 'https://example.com/video.mp4',
  status: BlogpostStatus.DRAFT,
};

describe('blogpostCreateSchema.body', () => {
  testZodSchemaWithValidData(blogpostCreateSchema.body, VALID_BODY, {
    describeName: 'blogpostCreateSchema.body validation',
  });

  testZodSchemaValidationRules(blogpostCreateSchema.body, VALID_BODY, [
    { type: 'required', field: 'title' },
    { type: 'required', field: 'extract' },
    { type: 'required', field: 'content' },
    { type: 'min', field: 'title', value: 1 },
    { type: 'max', field: 'title', value: 100 },
    { type: 'min', field: 'extract', value: 1 },
    { type: 'max', field: 'extract', value: 250 },
    { type: 'min', field: 'content', value: 1 },
    { type: 'max', field: 'content', value: 10000 },
  ]);

  it('should reject when imageUrl is not a valid url', () => {
    const result = blogpostCreateSchema.body.safeParse({
      ...VALID_BODY,
      imageUrl: 'not-a-url',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('imageUrl');
    }
  });
});
