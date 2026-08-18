import { createRoute } from '@hono/zod-openapi';

import { CreateInvitationUseCaseInterface } from '@/application/useCases/invitation/createInvitation/createInvitation.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import {
  jsonSuccessResponse,
  jsonErrorResponse,
  AppSuccessCodes,
  AppErrorCodes,
} from '@/entrypoints/api/helpers/hono.helper';
import { successResponse } from '@/entrypoints/api/helpers/response.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { defaultSuccessResponseSchema } from '@/entrypoints/api/schemas/common.schema';

import { invitationCreateSchema } from './schema';

const invitationCreateRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/',
  request: {
    body: {
      content: {
        'application/json': {
          schema: invitationCreateSchema.body,
        },
      },
    },
  },
  tags: ['admin', 'invitation'],
  operationId: 'AdminInvitationCreate',
  summary: 'Invitation - Create invitation',
  responses: {
    201: jsonSuccessResponse(AppSuccessCodes.INVITATION_CREATED, defaultSuccessResponseSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    409: jsonErrorResponse(AppErrorCodes.CONFLICT),
    500: jsonErrorResponse(AppErrorCodes.INTERNAL_SERVER_ERROR),
  },
});

invitationCreateRoute.openapi(route, async (c) => {
  const data = c.req.valid('json');
  const createInvitationUseCase = mainContainer.get<CreateInvitationUseCaseInterface>(TYPES.CreateInvitationUseCase);

  await createInvitationUseCase.executeCreateInvitation(data);

  return c.json(successResponse(c, AppSuccessCodes.INVITATION_CREATED), HttpStatuses.CREATED);
});

export { invitationCreateRoute };
