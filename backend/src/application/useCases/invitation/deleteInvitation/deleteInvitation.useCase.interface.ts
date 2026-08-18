export interface DeleteInvitationUseCaseInterface {
  executeDeleteInvitation(id: string): Promise<void>;
}
