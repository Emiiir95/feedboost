import { createRoute } from '@hono/zod-openapi';

import { SendContactEmailUseCaseInterface } from '@/application/useCases/contact/sendContactEmail/sendContactEmail.useCase.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { HttpStatuses } from '@/entrypoints/api/config/httpStatuses';
import { jsonSuccessResponse, jsonErrorResponse, AppErrorCodes } from '@/entrypoints/api/helpers/hono.helper';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { contactSendSchema } from './schema';

const contactSendRoute = getHonoApp();

const route = createRoute({
  method: 'post',
  path: '/',
  request: {
    body: {
      content: {
        'application/json': {
          schema: contactSendSchema.body,
        },
      },
    },
  },
  tags: ['public', 'contact'],
  operationId: 'PublicContactSend',
  summary: 'Contact - Send contact email',
  responses: {
    200: jsonSuccessResponse('Contact email sent successfully', contactSendSchema.response),
    400: jsonErrorResponse(AppErrorCodes.BAD_REQUEST),
  },
});

contactSendRoute.openapi(route, async (c) => {
  const { fromName, fromEmail, message, phone } = c.req.valid('json');

  const sendContactEmailUseCase = mainContainer.get<SendContactEmailUseCaseInterface>(TYPES.SendContactEmailUseCase);
  await sendContactEmailUseCase.execute({ fromName, fromEmail, message, phone });

  return c.json({ success: true }, HttpStatuses.OK);
});

export { contactSendRoute };
