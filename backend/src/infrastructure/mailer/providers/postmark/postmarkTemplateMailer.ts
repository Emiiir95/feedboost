import { ServerClient } from 'postmark';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import { TemplateMailerInterface } from '../../templateMailer.interface';
import { SendTemplateEmailOptions, TemplateMailerConfigOptions } from '../../templateMailer.types';

export interface PostmarkConfigOptions extends TemplateMailerConfigOptions {
  serverToken: string;
}

export class PostmarkTemplateMailer implements TemplateMailerInterface {
  private client: ServerClient;
  private config: PostmarkConfigOptions;

  constructor(
    config: PostmarkConfigOptions,
    private logger?: LoggerInterface,
  ) {
    this.config = {
      ...config,
      emailSend: config.emailSend ?? true,
    };

    this.client = new ServerClient(this.config.serverToken);
  }

  async sendTemplateEmail(options: SendTemplateEmailOptions): Promise<void> {
    if (!this.config.emailSend) {
      return;
    }

    const toAddresses = options.to.join(',');

    const attachments = options.attachments?.map((att) => ({
      Name: att.filename,
      Content: att.content,
      ContentType: att.contentType,
      ContentID: '',
    }));

    const templateConfig =
      options.template.type === 'id'
        ? { TemplateId: options.template.value }
        : { TemplateAlias: options.template.value };

    const templateIdentifier =
      options.template.type === 'id' ? `id:${options.template.value}` : `alias:${options.template.value}`;

    try {
      await this.client.sendEmailWithTemplate({
        From: this.config.fromEmail,
        To: toAddresses,
        ...templateConfig,
        TemplateModel: options.templateVariables,
        ...(options.replyTo && { ReplyTo: options.replyTo }),
        ...(options.cc && { Cc: options.cc.join(',') }),
        ...(options.bcc && { Bcc: options.bcc.join(',') }),
        ...(attachments && { Attachments: attachments }),
      });

      this.logger?.debug(`[PostmarkTemplateMailer] Email sent to ${toAddresses} using template ${templateIdentifier}`);
    } catch (error) {
      this.logger?.error(`[PostmarkTemplateMailer] Failed to send email to ${toAddresses}`, error);
      throw error;
    }
  }
}
