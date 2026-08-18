import { createRoute } from '@hono/zod-openapi';

import { RegisterInvitationUseCaseInterface } from '@/application/useCases/invitation/registerInvitation/registerInvitation.useCase.interface';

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

import { invitationRegisterSchema } from './schema';

const invitationRegisterRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/register',
  request: {
    body: {
      content: {
        'application/json': {
          schema: invitationRegisterSchema.body,
        },
      },
    },
  },
  tags: ['public', 'invitation'],
  operationId: 'PublicInvitationRegister',
  summary: 'Invitation - Register via invitation',
  responses: {
    201: jsonSuccessResponse(AppSuccessCodes.INVITATION_REGISTERED, defaultSuccessResponseSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
    409: jsonErrorResponse(AppErrorCodes.CONFLICT),
  },
});

invitationRegisterRoute.openapi(route, async (c) => {
  const data = c.req.valid('json');

  const registerInvitationUseCase = mainContainer.get<RegisterInvitationUseCaseInterface>(
    TYPES.RegisterInvitationUseCase,
  );
  await registerInvitationUseCase.executeRegisterInvitation(data);

  return c.json(successResponse(c, AppSuccessCodes.INVITATION_REGISTERED), HttpStatuses.CREATED);
});

export { invitationRegisterRoute };
