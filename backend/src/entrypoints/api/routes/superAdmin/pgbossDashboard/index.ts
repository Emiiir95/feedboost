import PgBoss from 'pg-boss';
import { createDashboard } from 'pg-bossman';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';

import { mainContainer } from '@/configuration/di/mainContainer';
import { TYPES } from '@/configuration/di/types';
import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';
import { registerShutdownCallback } from '@/entrypoints/api/loader/shutdownRegistry';
import { requireHttpsMiddleware } from '@/entrypoints/api/middlewares/requireHttps/requireHttps.middleware';

const pgbossDashboardRoute = getHonoApp();

/**
 * PgBoss Dashboard with Lazy Initialization and Auto-cleanup
 *
 * Note: This intentionally bypasses the QueueManager abstraction because
 * pg-bossman requires a direct PgBoss instance. This is acceptable since
 * the dashboard is read-only and only used for monitoring by super-admins.
 *
 * The connection is initialized on-demand and automatically closed after
 * 5 minutes of inactivity to save resources.
 */
let pgBossInstance: PgBoss | null = null;
let initPromise: Promise<PgBoss> | null = null;
let inactivityTimeout: NodeJS.Timeout | null = null;

// Timeout: 5 minutes d'inactivité avant fermeture automatique
const INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000;

const buildReadOnlyDbUrl = (envConfig: EnvConfigInterface): string => {
  const user = envConfig.dbUserDashboardPgboss;
  const password = encodeURIComponent(envConfig.dbPasswordDashboardPgboss);
  const { dbHost, dbPort, dbName, dbSocketConnection } = envConfig;

  if (dbSocketConnection) {
    return `postgresql://${user}:${password}@/${dbName}?host=/cloudsql/${dbHost}`;
  }
  return `postgresql://${user}:${password}@${dbHost}:${dbPort}/${dbName}`;
};

const stopPgBoss = async (logger: LoggerInterface): Promise<void> => {
  if (pgBossInstance) {
    try {
      await pgBossInstance.stop({ graceful: true });
      logger.debug('[PgBoss Dashboard] Stopped due to inactivity');
    } catch (error) {
      logger.error('[PgBoss Dashboard] Error stopping', { error });
    } finally {
      pgBossInstance = null;
      initPromise = null;
    }
  }
};

const resetInactivityTimeout = (logger: LoggerInterface): void => {
  // Annuler le timeout précédent s'il existe
  if (inactivityTimeout) {
    clearTimeout(inactivityTimeout);
  }

  // Programmer la fermeture après inactivité
  inactivityTimeout = setTimeout(() => {
    void stopPgBoss(logger).then(() => {
      inactivityTimeout = null;
    });
  }, INACTIVITY_TIMEOUT_MS);
};

const getPgBoss = async (): Promise<PgBoss> => {
  const logger = mainContainer.get<LoggerInterface>(TYPES.Logger);

  // Si l'instance existe, réinitialiser le timeout d'inactivité
  if (pgBossInstance) {
    resetInactivityTimeout(logger);
    return pgBossInstance;
  }

  // Réutiliser la promesse en cours si elle existe
  if (initPromise) {
    return initPromise;
  }

  // Initialisation lazy
  initPromise = (async () => {
    const envConfig = mainContainer.get<EnvConfigInterface>(TYPES.EnvConfig);
    const readOnlyDbUrl = buildReadOnlyDbUrl(envConfig);

    try {
      const boss = new PgBoss({ connectionString: readOnlyDbUrl, migrate: false, supervise: false, schedule: false });
      await boss.start();
      pgBossInstance = boss;
      logger.debug('[PgBoss Dashboard] Started with read-only connection (lazy init)');

      // Démarrer le timeout d'inactivité
      resetInactivityTimeout(logger);

      // Callback de shutdown pour l'arrêt propre de l'application
      registerShutdownCallback('pgboss-dashboard', async () => {
        if (inactivityTimeout) {
          clearTimeout(inactivityTimeout);
          inactivityTimeout = null;
        }
        await stopPgBoss(logger);
      });

      return boss;
    } catch (error) {
      // Réinitialiser l'état pour permettre un nouvel essai
      initPromise = null;
      logger.error('[PgBoss Dashboard] Failed to start', { error });
      throw error;
    }
  })();

  return initPromise;
};

// Create a minimal client for the dashboard (read-only)
const dashboardClient = {
  queues: {},
  events: {},
  getPgBoss,
};

const dashboard = createDashboard({
  client: dashboardClient,
  basePath: '/api/super-admin/pgboss/dashboard',
});

// Mount dashboard for all methods
pgbossDashboardRoute.use(requireHttpsMiddleware).all('/*', async (c) => {
  return dashboard(c.req.raw);
});

export { pgbossDashboardRoute };
