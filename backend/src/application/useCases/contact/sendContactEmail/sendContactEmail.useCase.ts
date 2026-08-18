import { inject, injectable } from 'inversify';

import { MailSenderInterface } from '@/domain/interfaces/adapters/mailSender.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import { TYPES } from '@/configuration/di/types';

import {
  SendContactEmailOptionsInterface,
  SendContactEmailUseCaseInterface,
} from './sendContactEmail.useCase.interface';

@injectable()
export class SendContactEmailUseCase implements SendContactEmailUseCaseInterface {
  constructor(
    @inject(TYPES.MailSender) private mailSender: MailSenderInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async execute(options: SendContactEmailOptionsInterface): Promise<void> {
    const { fromName, fromEmail, message, phone } = options;

    await this.mailSender.sendContactEmail({
      fromName,
      fromEmail,
      message,
      phone,
    });

    this.logger.debug(`Contact email sent from ${fromEmail}`);
  }
}
