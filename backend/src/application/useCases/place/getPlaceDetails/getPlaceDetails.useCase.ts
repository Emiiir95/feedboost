import { inject, injectable } from 'inversify';

import {
  PlaceAdapterInterface,
  PlaceDetailsOptionsInterface,
  PlaceDetailsResponseInterface,
} from '@/domain/interfaces/adapters/place.interface';

import { TYPES } from '@/configuration/di/types';

import { GetPlaceDetailsUseCaseInterface } from './getPlaceDetails.useCase.interface';

@injectable()
export class GetPlaceDetailsUseCase implements GetPlaceDetailsUseCaseInterface {
  constructor(@inject(TYPES.PlaceAdapter) private placeAdapter: PlaceAdapterInterface) {}

  async execute(options: PlaceDetailsOptionsInterface): Promise<PlaceDetailsResponseInterface> {
    const result = await this.placeAdapter.getPlaceDetails(options);
    return result;
  }
}
