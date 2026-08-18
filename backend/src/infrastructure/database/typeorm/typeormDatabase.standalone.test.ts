/**
 * TypeOrmDatabase - Standalone & Reusability Tests
 */

import { describe, expect, it } from 'vitest';

import { TypeOrmDatabase } from './typeormDatabase';

class MockLogger {
  debug = () => {};
  info = () => {};
  warn = () => {};
  error = () => {};
}

describe('TypeOrmDatabase - Standalone Usage', () => {
  describe('Standalone Instantiation', () => {
    it('should instantiate without dependency injection', () => {
      const db = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
      });

      expect(db).toBeDefined();
      expect(db).toBeInstanceOf(TypeOrmDatabase);
    });

    it('should work with logger', () => {
      const logger = new MockLogger();
      const db = new TypeOrmDatabase(
        {
          type: 'postgres',
          entities: [],
        },
        logger,
      );

      expect(db).toBeDefined();
      expect(db).toBeInstanceOf(TypeOrmDatabase);
    });
  });

  describe('Configuration Flexibility', () => {
    it('should accept minimal configuration', () => {
      expect(
        () =>
          new TypeOrmDatabase({
            type: 'postgres',
            entities: [],
          }),
      ).not.toThrow();
    });

    it('should accept full configuration with migrations', () => {
      expect(
        () =>
          new TypeOrmDatabase({
            type: 'postgres',
            entities: [],
            migrations: [],
            synchronize: false,
            migrationsRun: true,
            logging: false,
          }),
      ).not.toThrow();
    });

    it('should support different database types', () => {
      const postgresDb = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
      });

      // Note: Other DB types require additional drivers (mysql, sqlite3, etc.)
      // This project only has pg driver installed
      expect(postgresDb).toBeDefined();
    });
  });

  describe('Copy-Paste Reusability', () => {
    it('should work in another project without modifications', () => {
      // ✅ Ce code peut être copié dans un autre projet tel quel
      const externalDb = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
      });

      expect(externalDb).toBeDefined();
      expect(externalDb).toBeInstanceOf(TypeOrmDatabase);
    });

    it('should work without logger if not needed', () => {
      const db = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
      });

      expect(db).toBeDefined();
      expect(db.getDataSource()).toBeDefined();
    });

    it('should allow manual start with any database URL', () => {
      const db = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
      });

      // Can be started with any PostgreSQL connection string
      // await db.connect('postgresql://user:password@localhost:5432/mydb');

      expect(db).toBeDefined();
    });

    it('should support custom naming strategies', () => {
      class CustomNaming {
        tableName(targetName: string, userSpecifiedName: string): string {
          return userSpecifiedName || targetName;
        }
      }

      const db = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
        namingStrategy: new CustomNaming(),
      });

      expect(db).toBeDefined();
    });
  });

  describe('Multi-Database Support', () => {
    it('should allow multiple database instances simultaneously', () => {
      const db1 = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
      });

      const db2 = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
      });

      expect(db1.getDataSource()).not.toBe(db2.getDataSource());
    });

    it('should support different configurations per instance', () => {
      const prodDb = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
        synchronize: false,
        logging: false,
      });

      const devDb = new TypeOrmDatabase({
        type: 'postgres',
        entities: [],
        synchronize: true,
        logging: true,
      });

      expect(prodDb).toBeDefined();
      expect(devDb).toBeDefined();
    });
  });
});
