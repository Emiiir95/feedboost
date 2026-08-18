export type PlaceCountry = 'fr' | 'tr' | Lowercase<string>;

export interface PlaceSuggestionResponseInterface {
  placeId: string;
  address: string;
}

export interface PlaceAutocompleteOptionsInterface {
  input: string;
  countries?: PlaceCountry[];
  language?: string;
  sessionToken?: string;
  blacklistOtherCountries?: boolean;
}

export interface PlaceDetailsResponseInterface {
  placeId: string;
  address: string;
  city: string | null;
  postalCode: string | null;
  region: string | null;
  country: string | null;
  countryCode: string | null;
  coordinates: { latitude: number; longitude: number } | null;
}

export interface PlaceDetailsOptionsInterface {
  placeId: string;
  language?: string;
}

export interface PlaceAdapterInterface {
  autocomplete(options: PlaceAutocompleteOptionsInterface): Promise<PlaceSuggestionResponseInterface[]>;
  getPlaceDetails(options: PlaceDetailsOptionsInterface): Promise<PlaceDetailsResponseInterface>;
}
