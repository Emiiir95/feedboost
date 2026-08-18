import { Pool, PoolClient } from 'pg';
import { getMigrationPlans, getConstructionPlans } from 'pg-boss';

import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

export interface MigrationResultInterface {
  success: boolean;
  action: 'none' | 'migrated' | 'reset';
  previousVersion?: number;
  newVersion?: number;
  error?: string;
}

/**
 * Get current pg-boss schema version from database
 */
export const getCurrentVersion = async (pool: Pool): Promise<number> => {
  const result = await pool
    .query(`SELECT version FROM pgboss.version ORDER BY version DESC LIMIT 1`)
    .catch(() => ({ rows: [] }));

  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  return (result.rows[0]?.version as number) ?? 0;
};

/**
 * Get migration SQL if available, returns null if already at latest version
 */
export const getMigrationSql = (currentVersion: number): string | null => {
  try {
    const migrationSql = getMigrationPlans('pgboss', String(currentVersion));
    if (!migrationSql || migrationSql.trim() === '') {
      return null;
    }
    return migrationSql;
  } catch {
    // "Version X not found" means we're already at latest version
    return null;
  }
};

/**
 * Try to migrate pg-boss schema to latest version
 */
export const migrateSchema = async (
  client: PoolClient,
  currentVersion: number,
  logger?: LoggerInterface,
): Promise<void> => {
  const migrationSql = getMigrationSql(currentVersion);

  if (!migrationSql) {
    logger?.debug('[PgBoss] No migration needed');
    return;
  }

  logger?.info(`[PgBoss] Migrating from version ${currentVersion}...`);

  await client.query('BEGIN');
  await client.query(migrationSql);
  await client.query('COMMIT');

  logger?.info('[PgBoss] Migration successful');
};

/**
 * Reset pg-boss schema (drop and recreate from scratch)
 */
export const resetSchema = async (client: PoolClient, logger?: LoggerInterface): Promise<void> => {
  logger?.warn('[PgBoss] Resetting schema (all jobs will be deleted)...');

  const constructionSql = getConstructionPlans('pgboss');

  await client.query('BEGIN');
  await client.query('DROP SCHEMA IF EXISTS pgboss CASCADE');
  await client.query(constructionSql);
  await client.query('COMMIT');

  logger?.info('[PgBoss] Schema reset successful');
};

/**
 * Ensure pg-boss schema is up to date
 * - First tries migration
 * - If migration fails, resets the schema
 */
export const ensurePgBossSchema = async (
  dbUrl: string,
  logger?: LoggerInterface,
): Promise<MigrationResultInterface> => {
  const pool = new Pool({ connectionString: dbUrl });

  try {
    const currentVersion = await getCurrentVersion(pool);
    logger?.debug(`[PgBoss] Current schema version: ${currentVersion}`);

    const migrationSql = getMigrationSql(currentVersion);

    // No migration needed - already at latest version
    if (!migrationSql) {
      logger?.debug('[PgBoss] Schema is up to date');
      return { success: true, action: 'none', previousVersion: currentVersion, newVersion: currentVersion };
    }

    const client = await pool.connect();
    try {
      // Try migration first
      await migrateSchema(client, currentVersion, logger);

      const newVersion = await getCurrentVersion(pool);
      return { success: true, action: 'migrated', previousVersion: currentVersion, newVersion };
    } catch (migrationError) {
      await client.query('ROLLBACK').catch(() => {});
      logger?.warn(`[PgBoss] Migration failed: ${(migrationError as Error).message}`);

      // Migration failed, try reset
      try {
        await resetSchema(client, logger);

        const newVersion = await getCurrentVersion(pool);
        return { success: true, action: 'reset', previousVersion: currentVersion, newVersion };
      } catch (resetError) {
        await client.query('ROLLBACK').catch(() => {});
        throw resetError;
      }
    } finally {
      client.release();
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger?.error(`[PgBoss] Schema setup failed: ${errorMessage}`);
    return { success: false, action: 'none', error: errorMessage };
  } finally {
    await pool.end();
  }
};
