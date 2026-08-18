import { createRoute } from '@hono/zod-openapi';

import { PlaceAutocompleteUseCaseInterface } from '@/application/useCases/place/autocomplete/placeAutocomplete.useCase.interface';
import { PlaceCountry } from '@/domain/interfaces/adapters/place.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessGetResponse } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { placeAutocompleteSchema } from './schema';

const placeAutocompleteRoute = getHonoApp();

const getPlaceAutocompleteRoute = createRoute({
  method: 'get',
  path: '/autocomplete',
  tags: ['public', 'place'],
  operationId: 'publicPlaceAutocomplete',
  summary: 'Place - Autocomplete suggestions',
  request: {
    query: placeAutocompleteSchema.query,
    headers: placeAutocompleteSchema.headers,
  },
  responses: {
    200: jsonSuccessGetResponse(placeAutocompleteSchema.response),
  },
});

placeAutocompleteRoute.openapi(getPlaceAutocompleteRoute, async (c) => {
  const { input, countries, sessionToken } = c.req.valid('query');
  const headers = c.req.header();

  const placeAutocompleteUseCase = mainContainer.get<PlaceAutocompleteUseCaseInterface>(TYPES.PlaceAutocompleteUseCase);

  const suggestions = await placeAutocompleteUseCase.executePlaceAutocomplete({
    input,
    countries: countries.map((country) => country.toLowerCase() as PlaceCountry),
    sessionToken,
    language: headers['accept-language'],
  });

  return c.json(
    {
      suggestions: suggestions,
    },
    HttpStatuses.OK,
  );
});

export { placeAutocompleteRoute };
