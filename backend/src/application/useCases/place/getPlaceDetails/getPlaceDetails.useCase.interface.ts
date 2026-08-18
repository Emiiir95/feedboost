import {
  PlaceDetailsOptionsInterface,
  PlaceDetailsResponseInterface,
} from '@/domain/interfaces/adapters/place.interface';

export interface GetPlaceDetailsUseCaseInterface {
  execute(options: PlaceDetailsOptionsInterface): Promise<PlaceDetailsResponseInterface>;
}
