import { createRoute } from '@hono/zod-openapi';

import { GetAllInvitationsUseCaseInterface } from '@/application/useCases/invitation/getAllInvitations/getAllInvitations.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { InvitationSerializer } from '@/entrypoints/api/serializers/invitation.serializer';

import { invitationGetAllSchema } from './schema';

const invitationGetAllRoute = getHonoApp();

const route = createRoute({
  method: 'get',
  path: '/',
  tags: ['admin', 'invitation'],
  operationId: 'AdminInvitationGetAll',
  summary: 'Invitation - Get all',
  responses: {
    200: jsonSuccessResponse('Invitations retrieved successfully', invitationGetAllSchema.response),
    401: jsonErrorResponse(AppErrorCodes.UNAUTHORIZED),
    403: jsonErrorResponse(AppErrorCodes.FORBIDDEN),
  },
});

invitationGetAllRoute.openapi(route, async (c) => {
  const getAllInvitationsUseCase = mainContainer.get<GetAllInvitationsUseCaseInterface>(TYPES.GetAllInvitationsUseCase);
  const invitations = await getAllInvitationsUseCase.executeGetAllInvitations();

  return c.json(
    {
      invitations: invitations.map(InvitationSerializer.serialize),
    },
    HttpStatuses.OK,
  );
});

export { invitationGetAllRoute };
