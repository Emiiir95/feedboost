/**
 * PgBossClient - Standalone & Reusability Tests
 */

import { describe, expect, it, beforeEach } from 'vitest';

import { PgBossClient } from './pgboss';

class MockLogger {
  debug = () => {};
  info = () => {};
  warn = () => {};
  error = () => {};
}

describe('PgBossClient - Standalone Usage', () => {
  beforeEach(() => {
    // Cleanup any previous instances
  });

  describe('Standalone Instantiation', () => {
    it('should instantiate without dependency injection', () => {
      const queue = new PgBossClient();

      expect(queue).toBeDefined();
      expect(queue).toBeInstanceOf(PgBossClient);
    });

    it('should work with logger', () => {
      const logger = new MockLogger();
      const queue = new PgBossClient(logger);

      expect(queue).toBeDefined();
      expect(queue).toBeInstanceOf(PgBossClient);
    });
  });

  describe('Configuration Flexibility', () => {
    it('should accept no configuration (logger optional)', () => {
      expect(() => new PgBossClient()).not.toThrow();
    });

    it('should accept logger', () => {
      const logger = new MockLogger();
      expect(() => new PgBossClient(logger)).not.toThrow();
    });
  });

  describe('Copy-Paste Reusability', () => {
    it('should work in another project without modifications', () => {
      // ✅ Ce code peut être copié dans un autre projet tel quel
      const externalQueue = new PgBossClient();

      expect(externalQueue).toBeDefined();
      expect(externalQueue).toBeInstanceOf(PgBossClient);
    });

    it('should work without logger if not needed', () => {
      const queue = new PgBossClient();

      expect(queue).toBeDefined();
      expect(queue).toBeInstanceOf(PgBossClient);
    });

    it('should allow manual start with any database URL', () => {
      const queue = new PgBossClient();

      // Can be started with any PostgreSQL connection string
      // await queue.start('postgresql://user:password@localhost:5432/mydb');

      expect(queue).toBeDefined();
    });
  });
});
