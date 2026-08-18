import { z } from '@hono/zod-openapi';

import { RoleType } from '@/domain/entities/user/user.entity.interface';

import { PublicUserLiteSchemaPaser } from '@/entrypoints/api/serializers/user.serializer';
import { numberOrStringSchema, stringToEnumArraySchema } from '@/infrastructure/utils/zod.utils';

const UserSortBySchema = z.enum(['updatedAt', 'createdAt', 'email', 'lastName', 'firstName']);
const SortOrderSchema = z.enum(['ASC', 'DESC']);
const RoleTypeEnum = z.enum([RoleType.ADMIN, RoleType.EDITOR, RoleType.USER]);

export const userGetAllSchema = {
  query: z.object({
    role: stringToEnumArraySchema(RoleTypeEnum).optional(),
    limit: numberOrStringSchema.optional(),
    offset: numberOrStringSchema.optional(),
    sortBy: UserSortBySchema.optional(),
    sortOrder: SortOrderSchema.optional(),
    search: z.string().optional(),
  }),
  response: z.object({
    users: z.array(PublicUserLiteSchemaPaser),
    totalCount: z.number(),
  }),
};
