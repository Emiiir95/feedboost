import 'reflect-metadata';

import { ServerType } from '@hono/node-server';
import { OpenAPIHono } from '@hono/zod-openapi';
import nock from 'nock';
import { vi, beforeAll, afterAll, afterEach, inject } from 'vitest';

import { I18nInterface } from '@/application/i18n/i18n.interface';
import { JobDispatcherInterface } from '@/domain/interfaces/adapters/jobDispatcher.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';
import { TemplateMailerInterface } from '@/infrastructure/mailer/templateMailer.interface';
import { PgBossClientInterface } from '@/infrastructure/pgboss/pgboss.interface';

import { errorTranslations, customValidationTranslations, successTranslations } from '@/application/i18n/translations';
import { CustomEnvInterface } from '@/entrypoints/api/loader/getHonoApp';
import { bootstrap } from '@/entrypoints/api/loader/server';

import { getJobDispatcherMock } from '@/adapters/jobDispatcher/jobDispatcher.mock';
import { getTemplateMailerMock } from '@/infrastructure/mailer/templateMailer.mock';
import { getPgBossClientMock } from '@/infrastructure/pgboss/pgboss.mock';

import { TestDbService } from './testDb.service';
import { mainContainer } from '../di/mainContainer';
import { TYPES } from '../di/types';

const mockTemplateMailer = getTemplateMailerMock();
const mockPgBossClient = getPgBossClientMock();

// Block all external HTTP calls in integration tests
// This prevents accidental real API calls to Stripe, external services, etc.
// Allow localhost for testcontainers and the test server
nock.disableNetConnect();
nock.enableNetConnect((host) => {
  return host.includes('127.0.0.1') || host.includes('localhost');
});

vi.mock('@/infrastructure/googleCloudStorage/googleCloudStorage');

export let testDbService: TestDbService;
export let app: OpenAPIHono<CustomEnvInterface>;
let server: ServerType;

beforeAll(async () => {
  // Rebind services with proper mocks
  mainContainer.rebind<TemplateMailerInterface>(TYPES.TemplateMailer).toConstantValue(mockTemplateMailer);
  mainContainer.rebind<JobDispatcherInterface>(TYPES.JobDispatcher).toConstantValue(getJobDispatcherMock());
  mainContainer.rebind<PgBossClientInterface>(TYPES.PgBossClient).toConstantValue(mockPgBossClient);

  mainContainer.rebind(TYPES.GoogleCloudStorage).toConstantValue({
    uploadImage: vi.fn().mockResolvedValue({
      url: 'https://storage.googleapis.com/test-bucket/test-image.jpg',
      filename: 'test-image.jpg',
      size: 100,
    }),
    downloadImage: vi.fn().mockResolvedValue({
      buffer: Buffer.from('fake image data'),
    }),
    deleteImage: vi.fn().mockResolvedValue(undefined),
  });

  // Initialize i18n for error message and success translations
  const i18n = mainContainer.get<I18nInterface>(TYPES.I18n);
  await i18n.init({ errorTranslations, customValidationTranslations, successTranslations });

  const postgresUri = inject('postgresUri');

  const clientDatabase = mainContainer.get<ClientDatabaseInterface>(TYPES.ClientDatabase);
  await clientDatabase.connect(postgresUri);

  testDbService = new TestDbService(clientDatabase.getDataSource());
  const bootstrapApp = bootstrap();
  server = bootstrapApp.server;
  app = bootstrapApp.app;
});

afterEach(async () => {
  await testDbService.clear();
});

afterAll(async () => {
  await testDbService.close();

  // Restore nock to original state
  nock.cleanAll();
  nock.enableNetConnect();

  await new Promise<void>((resolve, reject) => {
    server.close((error?: Error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
});
