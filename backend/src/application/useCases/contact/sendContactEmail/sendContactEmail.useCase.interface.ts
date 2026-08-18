export interface SendContactEmailOptionsInterface {
  fromName: string;
  fromEmail: string;
  message: string;
  phone?: string;
}

export interface SendContactEmailUseCaseInterface {
  execute: (options: SendContactEmailOptionsInterface) => Promise<void>;
}
