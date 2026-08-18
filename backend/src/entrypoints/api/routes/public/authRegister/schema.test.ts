import { describe, it, expect } from 'vitest';

import { authRegisterSchema } from './schema';

describe('authRegisterSchema', () => {
  describe('body', () => {
    it('should validate a correct email and password', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: 'Password123!!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(true);
    });

    it('should reject an invalid email', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'not-an-email',
        password: 'Password123!!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('email');
      }
    });

    it('should reject when email is missing', () => {
      const result = authRegisterSchema.body.safeParse({
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('email');
      }
    });

    it('should reject when password is missing', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('password');
      }
    });

    it('should reject when password is empty', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: '',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('password');
      }
    });

    it('should reject when firstName is missing', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
        lastName: 'Doe',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('firstName');
      }
    });

    it('should reject when firstName is empty', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
        firstName: '',
        lastName: 'Doe',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('firstName');
      }
    });

    it('should reject when lastName is missing', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'John',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('lastName');
      }
    });

    it('should reject when lastName is empty', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'John',
        lastName: '',
        phoneNumber: '0606060606',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain('lastName');
      }
    });

    it('should accept when phoneNumber is missing (optional field)', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe',
      });
      expect(result.success).toBe(true);
    });

    it('should accept when phoneNumber is empty (optional field)', () => {
      const result = authRegisterSchema.body.safeParse({
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '',
      });
      expect(result.success).toBe(true);
    });
  });
});
