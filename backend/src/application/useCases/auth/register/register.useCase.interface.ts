export interface RegisterInputInterface {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  billingAddress: string | null;
  billingCity: string | null;
  billingPostalCode: string | null;
  billingCountry: string | null;
}

export interface RegisterUseCaseInterface {
  executeRegister(input: RegisterInputInterface): Promise<void>;
}
