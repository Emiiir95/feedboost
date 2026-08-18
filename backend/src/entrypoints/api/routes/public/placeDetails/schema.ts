import { z } from '@hono/zod-openapi';

export const schema = {
  params: z.object({
    placeId: z.string(),
  }),
  query: z.object({
    language: z.string().optional(),
  }),
  response: z.object({
    placeId: z.string(),
    address: z.string(),
    city: z.string().nullable(),
    postalCode: z.string().nullable(),
    region: z.string().nullable(),
    country: z.string().nullable(),
    countryCode: z.string().nullable(),
    coordinates: z
      .object({
        latitude: z.number(),
        longitude: z.number(),
      })
      .nullable(),
  }),
};
