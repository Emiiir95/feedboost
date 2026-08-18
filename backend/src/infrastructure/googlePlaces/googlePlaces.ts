import axios, { AxiosError } from 'axios';
import { z } from 'zod';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import {
  GooglePlacesAutocompleteOptionsInterface,
  GooglePlacesDetailsOptionsInterface,
  GooglePlacesInfrastructureInterface,
  GooglePlacesAutocompleteResponseInterface,
  GooglePlacesDetailsResponseInterface,
} from './googlePlaces.interface';
import {
  GooglePlacesAddressComponentType,
  GooglePlacesAutocompleteResponseSchema,
  GooglePlacesDetailsComponentField,
  GooglePlacesDetailsResponseSchema,
  GooglePlacesType,
} from './googlePlaces.type';

// Interface config dans le même fichier
export interface GooglePlacesConfigOptions {
  apiKey: string;
  timeout?: number;
}

// Module sans @injectable pour réutilisabilité
export class GooglePlacesInfrastructure implements GooglePlacesInfrastructureInterface {
  private readonly googlePlacesApiKey: string;
  private readonly timeout: number;
  private readonly autocompleteUrl = 'https://maps.googleapis.com/maps/api/place/autocomplete/json';
  private readonly detailsUrl = 'https://maps.googleapis.com/maps/api/place/details/json';

  constructor(
    config: GooglePlacesConfigOptions,
    private logger?: LoggerInterface,
  ) {
    this.googlePlacesApiKey = config.apiKey;
    this.timeout = config.timeout ?? 10000;
  }

  private handleApiError(error: unknown, context: { input?: string; placeId?: string }): never {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error_message?: string }>;
      const errorMessage = axiosError.response?.data?.error_message || axiosError.message;
      this.logger?.error('Error calling Google Places API', { error: errorMessage, ...context });
      throw new Error(`Google Places API error: ${errorMessage}`);
    }

    if (error instanceof z.ZodError) {
      this.logger?.error('Invalid response format from Google Places API', {
        zodError: error.errors,
        ...context,
      });
      throw new Error('Invalid response format from Google Places API');
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    this.logger?.error('Error calling Google Places API', { error: errorMessage, ...context });
    throw error;
  }

  extractAddressComponent(
    components: GooglePlacesDetailsResponseInterface['result']['address_components'],
    type: GooglePlacesAddressComponentType,
    returnType: 'long_name' | 'short_name' = 'long_name',
  ): string | null {
    const component = components.find((c) => c.types.includes(type));
    return component?.[returnType] ?? null;
  }

  async getAddressAutocomplete(
    input: string,
    options?: GooglePlacesAutocompleteOptionsInterface,
  ): Promise<GooglePlacesAutocompleteResponseInterface['predictions']> {
    const { region, language, components, sessionToken } = options ?? {};

    const params: Record<string, string | undefined> = {
      input,
      key: this.googlePlacesApiKey,
      region: region,
      language: language,
      types: GooglePlacesType.ADDRESS,
      components: components?.join('|'),
      sessiontoken: sessionToken,
    };

    this.logger?.debug('Google Places API params', { params });

    try {
      const response = await axios.get<GooglePlacesAutocompleteResponseInterface>(this.autocompleteUrl, {
        params,
        timeout: this.timeout,
      });

      const parsedData = GooglePlacesAutocompleteResponseSchema.parse(response.data);
      return parsedData.predictions;
    } catch (error) {
      this.handleApiError(error, { input });
    }
  }

  async getPlaceDetails(
    placeId: string,
    options?: GooglePlacesDetailsOptionsInterface,
  ): Promise<GooglePlacesDetailsResponseInterface['result']> {
    const { language } = options ?? {};

    const params: Record<string, string | undefined> = {
      place_id: placeId,
      key: this.googlePlacesApiKey,
      language,
      fields: [
        GooglePlacesDetailsComponentField.ADDRESS_COMPONENTS,
        GooglePlacesDetailsComponentField.GEOMETRY,
        GooglePlacesDetailsComponentField.NAME,
        GooglePlacesDetailsComponentField.TYPES,
        GooglePlacesDetailsComponentField.FORMATTED_ADDRESS,
      ].join(','),
    };

    this.logger?.debug('Google Places Details API params', { params });

    try {
      const response = await axios.get<GooglePlacesDetailsResponseInterface>(this.detailsUrl, {
        params,
        timeout: this.timeout,
      });

      const parsedData = GooglePlacesDetailsResponseSchema.parse(response.data);
      return parsedData.result;
    } catch (error) {
      this.handleApiError(error, { placeId });
    }
  }
}
