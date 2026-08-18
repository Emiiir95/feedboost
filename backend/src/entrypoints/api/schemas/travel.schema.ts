import { z } from '@hono/zod-openapi';

export const TravelTagEnum = z.enum(['TURKIYE', 'INTERNATIONAL', 'RELIGIOUS']);

export const TravelStatusEnum = z.enum(['ACTIVE', 'DRAFT', 'CLOSED', 'ARCHIVED']);

export const I18nStatusEnum = z.enum(['INCOMPLETE', 'PARTIAL', 'COMPLETE']);

export const MandatoryDocumentEnum = z.enum([
  'PASSPORT',
  'IDENTITY_PHOTO',
  'IDENTITY_CARD',
  'TRAVEL_VISA',
  'TRAVEL_INSURANCE',
  'HEALTH_CERTIFICATE',
  'VACCINATION_CERTIFICATE',
]);

export const TravelProgramItemSchema = z.object({
  title: z.string(),
  description: z.string(),
  image: z.string().url(),
});

export const AirportReferenceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  codeIata: z.string(),
});

export const BaseTravelSchema = z.object({
  id: z.string().uuid(),
  status: TravelStatusEnum,
  title: z.string().min(1).max(255),
  slug: z.string().min(1).max(255),
  tag: TravelTagEnum,
  shortDescription: z.string().nullable(),
  content: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  quota: z.number().int().positive(),
  disclaimer: z.string().nullable(),
  options: z.array(z.string()).nullish(),
  program: z.array(TravelProgramItemSchema).nullish(),
  mandatoryDocuments: z.array(MandatoryDocumentEnum).nullish(),
  healthSurveyUrl: z.string().url().nullable(),
  pictureUrls: z.array(z.string().url()).min(1),
  itineraryPictureUrl: z.string().url().nullish(),
  studentPriceReduction: z.number().nullish(),
});

// ------------------------------------------------------------
// ADMIN SCHEMAS
// ------------------------------------------------------------
export const TravelAdminResponseSchema = BaseTravelSchema.extend({
  airportDepartures: z.array(AirportReferenceSchema),
  aggregateI18nStatus: z.object({
    tr: I18nStatusEnum,
  }),
  aggregate: z.object({
    activeReservationCount: z.number().optional(),
    minimalPrice: z.number().optional(),
    minimumRoomPrice: z.number().nullable().optional(),
    minimumRoomPriceCapacity: z.number().nullable().optional(),
  }),
});

export const TravelAdminListSchema = TravelAdminResponseSchema.omit({
  disclaimer: true,
  content: true,
  options: true,
  program: true,
  mandatoryDocuments: true,
  healthSurveyUrl: true,
  itineraryPictureUrl: true,
  studentPriceReduction: true,
  airportDepartures: true,
});

// ------------------------------------------------------------
// PUBLIC SCHEMAS
// ------------------------------------------------------------
// Public response schema - full travel without admin-only fields
export const TravelPublicResponseSchema = BaseTravelSchema.omit({
  createdAt: true,
  updatedAt: true,
  healthSurveyUrl: true,
}).extend({
  airportDepartures: z.array(AirportReferenceSchema),
  activeReservationCount: z.number().optional(),
  minimalPrice: z.number().optional(),
  minimumRoomPrice: z.number().nullable().optional(),
  minimumRoomPriceCapacity: z.number().nullable().optional(),
});

export const TravelPublicListSchema = TravelPublicResponseSchema.omit({
  content: true,
  options: true,
  program: true,
  mandatoryDocuments: true,
  itineraryPictureUrl: true,
  disclaimer: true,
});
