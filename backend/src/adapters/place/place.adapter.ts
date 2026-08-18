import { inject, injectable } from 'inversify';

import {
  PlaceAdapterInterface,
  PlaceAutocompleteOptionsInterface,
  PlaceDetailsOptionsInterface,
  PlaceDetailsResponseInterface,
  PlaceSuggestionResponseInterface,
} from '@/domain/interfaces/adapters/place.interface';
import { GooglePlacesInfrastructureInterface } from '@/infrastructure/googlePlaces/googlePlaces.interface';

import { TYPES } from '@/configuration/di/types';
import {
  GooglePlacesAddressComponentType,
  GooglePlacesComponents,
} from '@/infrastructure/googlePlaces/googlePlaces.type';

@injectable()
export class PlaceAdapter implements PlaceAdapterInterface {
  constructor(
    @inject(TYPES.GooglePlaces)
    private googlePlacesInfrastructure: GooglePlacesInfrastructureInterface,
  ) {}

  async autocomplete(options: PlaceAutocompleteOptionsInterface): Promise<PlaceSuggestionResponseInterface[]> {
    const { input, countries, sessionToken, blacklistOtherCountries, language } = options;

    const googlePredictions = await this.googlePlacesInfrastructure.getAddressAutocomplete(input, {
      components:
        blacklistOtherCountries && countries?.length
          ? countries.map((country) => `country:${country}` as GooglePlacesComponents)
          : undefined,
      region: countries?.length ? countries[0] : undefined,
      language: language ?? (countries?.length ? countries[0] : undefined),
      sessionToken,
    });

    const suggestions: PlaceSuggestionResponseInterface[] = await Promise.all(
      googlePredictions.map((prediction) => ({
        placeId: prediction.place_id,
        address: prediction.description,
      })),
    );

    return suggestions;
  }

  async getPlaceDetails(options: PlaceDetailsOptionsInterface): Promise<PlaceDetailsResponseInterface> {
    const { placeId, language } = options;

    const details = await this.googlePlacesInfrastructure.getPlaceDetails(placeId, {
      language,
    });

    const baseDetails: PlaceDetailsResponseInterface = {
      placeId,
      address: details.formatted_address ?? '',
      country: this.googlePlacesInfrastructure.extractAddressComponent(
        details.address_components,
        GooglePlacesAddressComponentType.COUNTRY,
      ),
      countryCode: this.googlePlacesInfrastructure.extractAddressComponent(
        details.address_components,
        GooglePlacesAddressComponentType.COUNTRY,
        'short_name',
      ),
      city: this.googlePlacesInfrastructure.extractAddressComponent(
        details.address_components,
        GooglePlacesAddressComponentType.LOCALITY,
      ),
      postalCode: this.googlePlacesInfrastructure.extractAddressComponent(
        details.address_components,
        GooglePlacesAddressComponentType.POSTAL_CODE,
      ),
      region: this.googlePlacesInfrastructure.extractAddressComponent(
        details.address_components,
        GooglePlacesAddressComponentType.ADMINISTRATIVE_AREA_LEVEL_1,
      ),
      coordinates: details.geometry?.location
        ? {
            latitude: details.geometry.location.lat,
            longitude: details.geometry.location.lng,
          }
        : null,
    };

    return baseDetails;
  }
}
