import { createRoute } from '@hono/zod-openapi';

import { DeleteInvitationUseCaseInterface } from '@/application/useCases/invitation/deleteInvitation/deleteInvitation.useCase.interface';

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

import { invitationDeleteSchema } from './schema';

const invitationDeleteRoute = getHonoApp();

const route = createRoute({
  method: 'delete',
  path: '/{id}',
  request: {
    params: invitationDeleteSchema.params,
  },
  tags: ['admin', 'invitation'],
  operationId: 'AdminInvitationDelete',
  summary: 'Invitation - Delete invitation',
  responses: {
    200: jsonSuccessResponse(AppSuccessCodes.INVITATION_DELETED, defaultSuccessResponseSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
    500: jsonErrorResponse(AppErrorCodes.INTERNAL_SERVER_ERROR),
  },
});

invitationDeleteRoute.openapi(route, async (c) => {
  const id = c.req.param('id');

  const deleteInvitationUseCase = mainContainer.get<DeleteInvitationUseCaseInterface>(TYPES.DeleteInvitationUseCase);
  await deleteInvitationUseCase.executeDeleteInvitation(id);

  return c.json(successResponse(c, AppSuccessCodes.INVITATION_DELETED), HttpStatuses.OK);
});

export { invitationDeleteRoute };
