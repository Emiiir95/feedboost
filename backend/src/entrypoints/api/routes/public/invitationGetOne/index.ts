import { createRoute } from '@hono/zod-openapi';

import { GetInvitationUseCaseInterface } from '@/application/useCases/invitation/getInvitation/getInvitation.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { InvitationSerializer } from '@/entrypoints/api/serializers/invitation.serializer';

import { invitationGetOneSchema } from './schema';

const invitationGetOneRoute = getHonoApp();

const route = createRoute({
  method: 'get',
  path: '/{id}',
  request: {
    params: invitationGetOneSchema.params,
  },
  tags: ['public', 'invitation'],
  operationId: 'PublicInvitationGetOne',
  summary: 'Invitation - Get one invitation',
  responses: {
    200: jsonSuccessResponse('Invitation retrieved successfully', invitationGetOneSchema.response),
    404: jsonErrorResponse(AppErrorCodes.NOT_FOUND),
  },
});

invitationGetOneRoute.openapi(route, async (c) => {
  const id = c.req.param('id');

  const getInvitationUseCase = mainContainer.get<GetInvitationUseCaseInterface>(TYPES.GetInvitationUseCase);
  const result = await getInvitationUseCase.executeGetInvitation(id);

  return c.json(
    {
      invitation: InvitationSerializer.serialize(result.invitation),
      userExists: result.userExists,
    },
    HttpStatuses.OK,
  );
});

export { invitationGetOneRoute };
