export interface EmailAttachmentOptions {
  filename: string;
  content: string; // Base64 encoded
  contentType: string;
}

/**
 * Template identifier - either by numeric ID or alias string
 * Note: Alias is only supported by Postmark. Mailjet will throw if alias is used.
 */
export type TemplateIdentifier = { type: 'id'; value: number } | { type: 'alias'; value: string };

export interface SendTemplateEmailOptions {
  to: string[];
  template: TemplateIdentifier;
  templateVariables: Record<string, string>;
  subject?: string;
  replyTo?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: EmailAttachmentOptions[];
}

export interface TemplateMailerConfigOptions {
  fromEmail: string;
  emailSend: boolean;
  devModeEmail?: string;
  sandboxMode?: boolean;
}

export type EmailProvider = 'mailjet' | 'postmark';
