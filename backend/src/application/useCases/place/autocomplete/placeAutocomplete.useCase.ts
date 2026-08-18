import { inject, injectable } from 'inversify';

import { PlaceAdapterInterface, PlaceSuggestionResponseInterface } from '@/domain/interfaces/adapters/place.interface';

import { TYPES } from '@/configuration/di/types';

import {
  ExecutePlaceAutocompleteOptionsInterface,
  PlaceAutocompleteUseCaseInterface,
} from './placeAutocomplete.useCase.interface';

@injectable()
export class PlaceAutocompleteUseCase implements PlaceAutocompleteUseCaseInterface {
  constructor(@inject(TYPES.PlaceAdapter) private placeAdapter: PlaceAdapterInterface) {}

  async executePlaceAutocomplete(
    options: ExecutePlaceAutocompleteOptionsInterface,
  ): Promise<PlaceSuggestionResponseInterface[]> {
    const { input, countries, language, sessionToken } = options;

    const suggestions = await this.placeAdapter.autocomplete({
      input,
      countries,
      language,
      sessionToken,
    });

    return suggestions;
  }
}
