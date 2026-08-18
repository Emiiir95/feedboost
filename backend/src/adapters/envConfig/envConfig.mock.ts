import { faker } from '@faker-js/faker';
import { Mocked } from 'vitest';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';

export const getEnvConfigMock = (): Mocked<EnvConfigInterface> => {
  const dbUser = faker.internet.userName();
  const dbPassword = faker.internet.password();
  const dbHost = faker.internet.ip();
  const dbPort = faker.number.int({ min: 1, max: 65535 });
  const dbName = 'postgres';
  const dbUrl = `postgres://${dbUser}:${dbPassword}@${dbHost}:${dbPort}/${dbName}`;

  return {
    nodeEnv: faker.helpers.arrayElement(['development', 'production', 'test']),
    port: faker.internet.port(),
    logLevel: faker.helpers.arrayElement(['debug', 'info', 'warn', 'error']),
    projectName: 'starter',
    gcpProjectId: undefined,

    // Database
    autoMigration: faker.datatype.boolean(),
    logSql: faker.datatype.boolean(),
    dbName,
    dbHost,
    dbPort,
    dbUser,
    dbPassword,
    dbUrl,
    dbSocketConnection: faker.datatype.boolean(),

    // JWT
    accessTokenSecret: faker.string.alphanumeric(32),
    accessTokenExpiration: faker.number.int({ min: 300, max: 3600 }),
    refreshTokenSecret: faker.string.alphanumeric(32),
    refreshTokenExpiration: faker.number.int({ min: 86400, max: 604800 }),
    accountTokenSecret: faker.string.alphanumeric(32),
    accountTokenExpiration: faker.number.int({ min: 300, max: 3600 }),

    // SMTP
    smtpUrl: `smtp://${faker.internet.ip()}:${faker.number.int({ min: 1, max: 65535 })}`,
    fromEmail: faker.internet.email(),
    emailSend: faker.datatype.boolean(),

    // Google Cloud Storage
    googleCloudStorageMediaBucketName: faker.string.alphanumeric(32),
    googleCloudStoragePrivateBucketName: faker.string.alphanumeric(32),

    // Google Places
    googlePlacesApiKey: faker.string.alphanumeric(32),

    // Mailjet
    mailjetApiKey: faker.string.alphanumeric(32),
    mailjetApiSecret: faker.string.alphanumeric(32),
    mailjetSandboxMode: faker.datatype.boolean(),
    mailjetDevModeEmail: faker.internet.email(),

    // Postmark
    postmarkServerToken: faker.string.alphanumeric(32),

    // Super Admin
    superAdminLogin: faker.internet.userName(),
    superAdminPassword: faker.internet.password(),

    // URLs
    backOfficeUrl: faker.internet.url(),
    adminInvitationRegisterUrlWithParam: `${faker.internet.url()}/register-invitation?invitationId=`,

    // PgBoss Dashboard
    dbUserDashboardPgboss: faker.internet.userName(),
    dbPasswordDashboardPgboss: faker.internet.password(),
  };
};
