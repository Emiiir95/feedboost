export interface SendResetPasswordEmailOptions {
  email: string;
  tokenValue: string;
}

export interface SendRegisterEmailOptions {
  email: string;
  tokenValue: string;
}

export interface SendInvitationEmailOptions {
  email: string;
  invitationId: string;
}

export interface AdminReservationDetailsOptions {
  travelTitle: string;
  reservationId: string;
  totalPrice: number;
}
export interface SendAdminReservationWithWelcomeEmailOptions {
  email: string;
  firstName: string;
  tokenValue: string;
  reservationDetails: AdminReservationDetailsOptions;
}
export interface SendAdminReservationSummaryEmailOptions {
  email: string;
  firstName: string;
  reservationDetails: AdminReservationDetailsOptions;
}

export interface SendContactEmailOptionsInterface {
  fromName: string;
  fromEmail: string;
  message: string;
  phone?: string;
}

export interface MailSenderInterface {
  sendResetPasswordEmail: (options: SendResetPasswordEmailOptions) => Promise<void>;
  sendRegisterEmail: (options: SendRegisterEmailOptions) => Promise<void>;
  sendInvitationEmail: (options: SendInvitationEmailOptions) => Promise<void>;
  sendContactEmail: (options: SendContactEmailOptionsInterface) => Promise<void>;
}
