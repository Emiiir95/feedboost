import { z } from 'zod';

// Google Places Types - https://developers.google.com/maps/documentation/places/web-service/legacy/autocomplete#request-parameters
export enum GooglePlacesType {
  GEOCODE = 'geocode', // precise address results
  ADDRESS = 'address', // precise address results
  ESTABLISHMENT = 'establishment', // businesses, places with name
  CITIES = '(cities)', // results that correspond to cities
  REGIONS = '(regions)', // results that correspond to regions
}

// Google Places Components - restrictions by country (ISO 3166-1 Alpha-2)
export type GooglePlacesComponents = `country:fr` | `country:tr` | `country:${string}`;

// Address Component Types
export enum GooglePlacesAddressComponentType {
  COUNTRY = 'country',
  LOCALITY = 'locality',
  POSTAL_CODE = 'postal_code',
  ADMINISTRATIVE_AREA_LEVEL_1 = 'administrative_area_level_1',
  ADMINISTRATIVE_AREA_LEVEL_2 = 'administrative_area_level_2',
  ADMINISTRATIVE_AREA_LEVEL_3 = 'administrative_area_level_3',
  ADMINISTRATIVE_AREA_LEVEL_4 = 'administrative_area_level_4',
  ADMINISTRATIVE_AREA_LEVEL_5 = 'administrative_area_level_5',
  STREET_NUMBER = 'street_number',
  ROUTE = 'route',
  SUBLOCALITY = 'sublocality',
  SUBLOCALITY_LEVEL_1 = 'sublocality_level_1',
  SUBLOCALITY_LEVEL_2 = 'sublocality_level_2',
  SUBLOCALITY_LEVEL_3 = 'sublocality_level_3',
  SUBLOCALITY_LEVEL_4 = 'sublocality_level_4',
  SUBLOCALITY_LEVEL_5 = 'sublocality_level_5',
  NEIGHBORHOOD = 'neighborhood',
  PREMISE = 'premise',
  SUBPREMISE = 'subpremise',
  POINT_OF_INTEREST = 'point_of_interest',
  ESTABLISHMENT = 'establishment',
  POLITICAL = 'political',
}

// Common Types
export const GooglePlacesStatusEnum = z.enum([
  'OK',
  'ZERO_RESULTS',
  'OVER_QUERY_LIMIT',
  'REQUEST_DENIED',
  'INVALID_REQUEST',
  'UNKNOWN_ERROR',
]);

// Autocomplete API
export const GooglePlacesAutocompleteResponseSchema = z.object({
  predictions: z.array(
    z.object({
      place_id: z.string(),
      description: z.string(),
      types: z.array(z.string()),
      structured_formatting: z
        .object({
          main_text: z.string(),
          secondary_text: z.string(),
        })
        .optional(),
      terms: z
        .array(
          z.object({
            offset: z.number(),
            value: z.string(),
          }),
        )
        .optional(),
    }),
  ),
  status: GooglePlacesStatusEnum,
  error_message: z.string().optional(),
});

// Details API
export const GooglePlacesDetailsResponseSchema = z.object({
  result: z.object({
    address_components: z.array(
      z.object({
        long_name: z.string(),
        short_name: z.string(),
        types: z.array(z.string()),
      }),
    ),
    geometry: z.object({
      location: z.object({
        lat: z.number(),
        lng: z.number(),
      }),
    }),
    formatted_address: z.string().optional(),
    name: z.string().optional(),
    types: z.array(z.string()).optional(),
  }),
  status: GooglePlacesStatusEnum,
  error_message: z.string().optional(),
});

export enum GooglePlacesDetailsComponentField {
  ADDRESS_COMPONENTS = 'address_components',
  GEOMETRY = 'geometry',
  FORMATTED_ADDRESS = 'formatted_address',
  NAME = 'name',
  TYPES = 'types',
}
