import Mailjet from 'node-mailjet';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import { TemplateMailerInterface } from '../../templateMailer.interface';
import { SendTemplateEmailOptions, TemplateMailerConfigOptions } from '../../templateMailer.types';

export interface MailjetConfigOptions extends TemplateMailerConfigOptions {
  apiKey: string;
  apiSecret: string;
}

export class MailjetTemplateMailer implements TemplateMailerInterface {
  private mailjet: Mailjet;
  private config: MailjetConfigOptions;

  constructor(
    config: MailjetConfigOptions,
    private logger?: LoggerInterface,
  ) {
    this.config = {
      ...config,
      emailSend: config.emailSend ?? true,
      sandboxMode: config.sandboxMode ?? false,
    };

    this.mailjet = new Mailjet({
      apiKey: this.config.apiKey,
      apiSecret: this.config.apiSecret,
    });
  }

  async sendTemplateEmail(options: SendTemplateEmailOptions): Promise<void> {
    if (options.template.type === 'alias') {
      throw new Error('[MailjetTemplateMailer] Template alias is not supported by Mailjet. Use template ID instead.');
    }

    if (!this.config.emailSend) {
      return;
    }

    const isDevMode = !!this.config.devModeEmail;

    const toField = isDevMode ? [{ Email: this.config.devModeEmail! }] : options.to.map((email) => ({ Email: email }));

    const attachments = options.attachments?.map((att) => ({
      ContentType: att.contentType,
      Filename: att.filename,
      Base64Content: att.content,
    }));

    try {
      await this.mailjet.post('send', { version: 'v3.1' }).request({
        Messages: [
          {
            From: {
              Email: this.config.fromEmail,
            },
            ...(options.replyTo && {
              ReplyTo: {
                Email: options.replyTo,
              },
            }),
            ...(options.cc &&
              !isDevMode && {
                Cc: options.cc.map((email) => ({ Email: email })),
              }),
            ...(options.bcc &&
              !isDevMode && {
                Bcc: options.bcc.map((email) => ({ Email: email })),
              }),
            Subject: options.subject,
            To: toField,
            TemplateID: options.template.value,
            Variables: options.templateVariables,
            TemplateLanguage: true,
            Attachments: attachments,
          },
        ],
        SandboxMode: this.config.sandboxMode,
      });

      this.logger?.debug(
        `[MailjetTemplateMailer] Email sent to ${toField.map((recipient) => recipient.Email).join(', ')} using template id:${options.template.value}`,
      );
    } catch (error) {
      this.logger?.error(
        `[MailjetTemplateMailer] Failed to send email to ${toField.map((recipient) => recipient.Email).join(', ')}`,
        error,
      );
      throw error;
    }
  }
}
