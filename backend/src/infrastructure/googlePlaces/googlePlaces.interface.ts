import { z } from 'zod';

import {
  GooglePlacesAddressComponentType,
  GooglePlacesAutocompleteResponseSchema,
  GooglePlacesDetailsResponseSchema,
  GooglePlacesComponents,
} from './googlePlaces.type';

// Request Options
export interface GooglePlacesAutocompleteOptionsInterface {
  language?: string;
  region?: string;
  components?: GooglePlacesComponents[];
  sessionToken?: string;
}

export interface GooglePlacesDetailsOptionsInterface {
  language?: string;
}

// Response Types - inferred from Zod schemas
export type GooglePlacesAutocompleteResponseInterface = z.infer<typeof GooglePlacesAutocompleteResponseSchema>;
export type GooglePlacesDetailsResponseInterface = z.infer<typeof GooglePlacesDetailsResponseSchema>;

// Infrastructure Interface
export interface GooglePlacesInfrastructureInterface {
  getAddressAutocomplete(
    input: string,
    options?: GooglePlacesAutocompleteOptionsInterface,
  ): Promise<GooglePlacesAutocompleteResponseInterface['predictions']>;

  getPlaceDetails(
    placeId: string,
    options?: GooglePlacesDetailsOptionsInterface,
  ): Promise<GooglePlacesDetailsResponseInterface['result']>;

  // Helper methods for address components
  extractAddressComponent(
    components: GooglePlacesDetailsResponseInterface['result']['address_components'],
    type: GooglePlacesAddressComponentType,
    returnType?: 'long_name' | 'short_name',
  ): string | null;
}
