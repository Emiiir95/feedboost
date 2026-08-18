import { AdminUserGetAll200UsersItem } from '@packages/sdk/src';
import { describe, expect, it } from 'vitest';

import { formatBillingAddress } from './user';

const createUserMock = (overrides: Partial<AdminUserGetAll200UsersItem> = {}): AdminUserGetAll200UsersItem => ({
  id: '1',
  email: 'user@example.com',
  firstName: 'John',
  lastName: 'Doe',
  role: 'USER',
  permissions: [],
  phoneNumber: null,
  newsletter: false,
  emailVerified: true,
  billingAddress: null,
  billingAddressComplement: null,
  billingCity: null,
  billingPostalCode: null,
  billingCountry: null,
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('formatBillingAddress', () => {
  it('should return the hyphen fallback when billingAddress is null', () => {
    expect(formatBillingAddress(createUserMock({ billingAddress: null }))).toBe('-');
  });

  it('should return the hyphen fallback when billingAddress is an empty string', () => {
    expect(formatBillingAddress(createUserMock({ billingAddress: '' }))).toBe('-');
  });

  it('should return only the street address when no other billing field is set', () => {
    expect(formatBillingAddress(createUserMock({ billingAddress: '123 rue de Paris' }))).toBe('123 rue de Paris');
  });

  it('should join every billing part in order with commas when all are present', () => {
    expect(
      formatBillingAddress(
        createUserMock({
          billingAddress: '123 rue de Paris',
          billingAddressComplement: 'Apt 4B',
          billingCity: 'Paris',
          billingPostalCode: '75001',
          billingCountry: 'France',
        })
      )
    ).toBe('123 rue de Paris, Apt 4B, Paris, 75001, France');
  });

  it('should skip null billing fields while keeping the present ones', () => {
    expect(
      formatBillingAddress(
        createUserMock({
          billingAddress: '123 rue de Paris',
          billingAddressComplement: null,
          billingCity: 'Paris',
          billingPostalCode: null,
          billingCountry: 'France',
        })
      )
    ).toBe('123 rue de Paris, Paris, France');
  });

  it('should treat empty-string billing fields as absent', () => {
    expect(
      formatBillingAddress(
        createUserMock({
          billingAddress: '123 rue de Paris',
          billingAddressComplement: '',
          billingCity: '',
          billingPostalCode: '75001',
          billingCountry: '',
        })
      )
    ).toBe('123 rue de Paris, 75001');
  });

  it('should keep the address and complement together when only those two are set', () => {
    expect(
      formatBillingAddress(
        createUserMock({
          billingAddress: '123 rue de Paris',
          billingAddressComplement: 'Apt 4B',
        })
      )
    ).toBe('123 rue de Paris, Apt 4B');
  });
});
