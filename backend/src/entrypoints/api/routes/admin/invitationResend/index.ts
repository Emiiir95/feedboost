import { createRoute } from '@hono/zod-openapi';

import { ResendInvitationUseCaseInterface } from '@/application/useCases/invitation/resendInvitation/resendInvitation.useCase.interface';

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

import { invitationResendSchema } from './schema';

const invitationResendRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/{id}/resend',
  request: {
    params: invitationResendSchema.params,
  },
  tags: ['admin', 'invitation'],
  operationId: 'AdminInvitationResend',
  summary: 'Invitation - Resend invitation email',
  responses: {
    200: jsonSuccessResponse(AppSuccessCodes.INVITATION_RESENT, defaultSuccessResponseSchema),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

invitationResendRoute.openapi(route, async (c) => {
  const id = c.req.param('id');

  const resendInvitationUseCase = mainContainer.get<ResendInvitationUseCaseInterface>(TYPES.ResendInvitationUseCase);
  await resendInvitationUseCase.executeResendInvitation(id);

  return c.json(successResponse(c, AppSuccessCodes.INVITATION_RESENT), HttpStatuses.OK);
});

export { invitationResendRoute };
