import { inject, injectable } from 'inversify';
import { v4 } from 'uuid';

import { AppErrorCodes } from '@/application/errors/app.error.interface';
import { PasswordServiceInterface } from '@/application/services/password/password.service.interface';
import { UserInterface } from '@/domain/entities/user/user.entity.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';
import { UserRepositoryInterface } from '@/domain/interfaces/repositories/user.repository.interface';

import { AppError } from '@/application/errors/app.error';
import { TYPES } from '@/configuration/di/types';

import {
  RegisterInvitationInputInterface,
  RegisterInvitationUseCaseInterface,
} from './registerInvitation.useCase.interface';

@injectable()
export class RegisterInvitationUseCase implements RegisterInvitationUseCaseInterface {
  constructor(
    @inject(TYPES.InvitationRepository) private invitationRepository: InvitationRepositoryInterface,
    @inject(TYPES.UserRepository) private userRepository: UserRepositoryInterface,
    @inject(TYPES.PasswordService) private passwordService: PasswordServiceInterface,
    @inject(TYPES.Logger) private logger: LoggerInterface,
  ) {}

  async executeRegisterInvitation(input: RegisterInvitationInputInterface): Promise<void> {
    const { invitationId, firstName, lastName, password, phoneNumber } = input;

    // Get the invitation
    const invitation = await this.invitationRepository.findById(invitationId);
    if (!invitation) {
      throw new AppError({
        code: AppErrorCodes.NOT_FOUND_INVITATION,
        message: 'Invitation not found',
        privateContext: { invitationId },
      });
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(invitation.email);

    if (existingUser) {
      // User exists → grant invited role
      await this.userRepository.updateOne(existingUser.id, {
        role: invitation.role,
        updatedAt: new Date(),
      });

      // Delete the invitation
      await this.invitationRepository.delete(invitationId);

      this.logger.debug('Existing user granted role from invitation', {
        userId: existingUser.id,
        invitationId,
        email: invitation.email,
        role: invitation.role,
      });
      return;
    }

    // User doesn't exist → create new user with admin rights
    // Validate required fields
    if (!firstName || !lastName || !password) {
      throw new AppError({
        code: AppErrorCodes.BAD_REQUEST_INVALID_DATA,
        message: 'firstName, lastName and password are required for new users',
      });
    }

    // Validate password complexity
    const isPasswordValid = this.passwordService.checkPasswordComplexity(password);
    if (!isPasswordValid) {
      throw new AppError({
        code: AppErrorCodes.BAD_REQUEST_INVALID_PASSWORD_COMPLEXITY,
        message: 'Invalid password complexity',
      });
    }

    // Hash password
    const hashedPassword = await this.passwordService.hashPassword(password);

    // Create user
    const now = new Date();
    const user: UserInterface = {
      id: v4(),
      email: invitation.email,
      password: hashedPassword,
      role: invitation.role,
      permissions: [],
      firstName,
      lastName,
      billingAddress: null,
      billingAddressComplement: null,
      billingCity: null,
      billingPostalCode: null,
      billingCountry: null,
      phoneNumber: phoneNumber ?? null,
      newsletter: false,
      termsOfUseAcceptationDate: null,
      stripeCustomerId: null,
      emailVerified: true, // No need for validation since they were invited
      preferredLanguage: '',
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
      userTokens: [],
    };

    await this.userRepository.create(user);

    // Delete the invitation
    await this.invitationRepository.delete(invitationId);

    this.logger.debug('User registered from invitation', {
      userId: user.id,
      invitationId,
      email: invitation.email,
    });
  }
}
