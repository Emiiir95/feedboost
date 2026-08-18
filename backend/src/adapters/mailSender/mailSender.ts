import { inject, injectable } from 'inversify';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import {
  MailSenderInterface,
  SendContactEmailOptionsInterface,
  SendInvitationEmailOptions,
  SendRegisterEmailOptions,
  SendResetPasswordEmailOptions,
} from '@/domain/interfaces/adapters/mailSender.interface';
import { TemplateMailerInterface } from '@/infrastructure/mailer/templateMailer.interface';

import { TYPES } from '@/configuration/di/types';

@injectable()
export class MailSender implements MailSenderInterface {
  constructor(
    @inject(TYPES.TemplateMailer) private templateMailer: TemplateMailerInterface,
    @inject(TYPES.EnvConfig) private envConfig: EnvConfigInterface,
  ) {}

  async sendResetPasswordEmail(options: SendResetPasswordEmailOptions): Promise<void> {
    const { email, tokenValue } = options;

    await this.templateMailer.sendTemplateEmail({
      to: [email],
      template: { type: 'alias', value: 'reset-password' },
      templateVariables: {
        resetPasswordUrl: `${this.envConfig.backOfficeUrl}/reset-password?token=${tokenValue}`,
      },
    });
  }

  async sendRegisterEmail({ email, tokenValue }: SendRegisterEmailOptions): Promise<void> {
    await this.templateMailer.sendTemplateEmail({
      to: [email],
      template: { type: 'alias', value: 'activate-account' },
      templateVariables: {
        validateAccountUrl: `${this.envConfig.backOfficeUrl}/validate-account?token=${tokenValue}`,
      },
    });
  }

  async sendInvitationEmail({ email, invitationId }: SendInvitationEmailOptions): Promise<void> {
    await this.templateMailer.sendTemplateEmail({
      to: [email],
      template: { type: 'alias', value: 'invitation' },
      templateVariables: {
        registrationUrl: `${this.envConfig.adminInvitationRegisterUrlWithParam}${invitationId}`,
      },
    });
  }

  async sendContactEmail(options: SendContactEmailOptionsInterface): Promise<void> {
    const { fromName, fromEmail, message, phone } = options;

    await this.templateMailer.sendTemplateEmail({
      to: ['contact@example.com'],
      template: { type: 'alias', value: 'contact' },
      templateVariables: {
        fromName,
        fromEmail,
        message,
        phone: phone || 'Non renseigné',
      },
    });
  }
}
