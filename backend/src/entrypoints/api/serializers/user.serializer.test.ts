import { describe, it, expect } from 'vitest';

import { RoleType, UserInterface } from '@/domain/entities/user/user.entity.interface';

import { UserSerializer, PublicUserLite, PublicUser } from './user.serializer';

describe('UserSerializer', () => {
  const mockUser: UserInterface = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    role: RoleType.USER,
    permissions: [],
    firstName: 'John',
    lastName: 'Doe',
    phoneNumber: '+1234567890',
    newsletter: false,
    termsOfUseAcceptationDate: null,
    stripeCustomerId: null,
    createdAt: new Date('2023-01-01T00:00:00Z'),
    updatedAt: new Date('2023-01-02T00:00:00Z'),
    password: 'password',
    emailVerified: true,
    userTokens: [],
    billingAddress: '123 Main St',
    billingAddressComplement: 'Apt 1',
    billingCity: 'New York',
    billingPostalCode: '10001',
    billingCountry: 'USA',
    preferredLanguage: '',
    lastLoginAt: new Date('2023-01-02T12:00:00Z'),
  };

  describe('serializeLite', () => {
    it('should correctly serialize a valid user to PublicUserLite', () => {
      const result = UserSerializer.serializeLite(mockUser);
      const expected: PublicUserLite = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: RoleType.USER,
        permissions: [],
        phoneNumber: '+1234567890',
        newsletter: false,
        emailVerified: true,
        billingAddress: '123 Main St',
        billingAddressComplement: 'Apt 1',
        billingCity: 'New York',
        billingPostalCode: '10001',
        billingCountry: 'USA',
        lastLoginAt: '2023-01-02T12:00:00.000Z',
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-02T00:00:00.000Z',
      };
      expect(result).toEqual(expected);
    });

    it('should throw an error when serializing an invalid user', () => {
      const invalidUser = { ...mockUser, email: 'invalid-email' };
      expect(() => UserSerializer.serializeLite(invalidUser)).toThrow();
    });
  });

  describe('serialize', () => {
    it('should correctly serialize a valid user to PublicUser', () => {
      const result = UserSerializer.serialize(mockUser);
      const expected: PublicUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        role: RoleType.USER,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-02T00:00:00.000Z',
      };
      expect(result).toEqual(expected);
    });

    it('should throw an error when serializing an invalid user', () => {
      const invalidUser = { ...mockUser, id: 'invalid-uuid' };
      expect(() => UserSerializer.serialize(invalidUser)).toThrow();
    });
  });
});
