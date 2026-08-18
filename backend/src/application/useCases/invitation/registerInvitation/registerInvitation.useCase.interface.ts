export interface RegisterInvitationInputInterface {
  invitationId: string;
  // These fields are optional when user already exists
  firstName?: string;
  lastName?: string;
  password?: string;
  phoneNumber?: string | null;
}

export interface RegisterInvitationUseCaseInterface {
  executeRegisterInvitation(input: RegisterInvitationInputInterface): Promise<void>;
}
