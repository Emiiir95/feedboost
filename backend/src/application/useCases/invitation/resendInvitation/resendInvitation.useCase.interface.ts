export interface ResendInvitationUseCaseInterface {
  executeResendInvitation(id: string): Promise<void>;
}
