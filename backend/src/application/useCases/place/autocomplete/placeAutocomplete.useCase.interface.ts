import { PlaceCountry, PlaceSuggestionResponseInterface } from '@/domain/interfaces/adapters/place.interface';

export interface ExecutePlaceAutocompleteOptionsInterface {
  input: string;
  countries?: PlaceCountry[];
  language?: string;
  sessionToken?: string;
}

export interface PlaceAutocompleteUseCaseInterface {
  executePlaceAutocomplete(
    options: ExecutePlaceAutocompleteOptionsInterface,
  ): Promise<PlaceSuggestionResponseInterface[]>;
}
