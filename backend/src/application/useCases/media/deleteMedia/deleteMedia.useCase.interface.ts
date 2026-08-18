export interface DeleteMediaUseCaseInterface {
  executeDeleteMedia(id: string): Promise<void>;
}
