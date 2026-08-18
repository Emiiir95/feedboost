import { injectable } from 'inversify';
import { z } from 'zod';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';

import { parseNumber, parseBoolean } from '@/configuration/utils/zodParser';

@injectable()
export class EnvConfig implements EnvConfigInterface {
  readonly nodeEnv: string;
  readonly port: number;
  readonly logLevel: string;
  readonly projectName: string;
  readonly gcpProjectId?: string;

  // Database
  readonly autoMigration: boolean;
  readonly logSql: boolean;
  readonly dbName: string;
  readonly dbHost: string;
  readonly dbPort: number;
  readonly dbUser: string;
  readonly dbPassword: string;
  readonly dbUrl: string;
  readonly dbSocketConnection: boolean;

  // JWT
  readonly accessTokenSecret: string;
  readonly accessTokenExpiration: number;
  readonly refreshTokenSecret: string;
  readonly refreshTokenExpiration: number;
  readonly accountTokenSecret: string;
  readonly accountTokenExpiration: number;

  // SMTP
  readonly smtpUrl: string;
  readonly fromEmail: string;
  readonly emailSend: boolean;

  // Google Cloud Storage
  readonly googleCloudStorageMediaBucketName: string;
  readonly googleCloudStoragePrivateBucketName: string;

  // Google Places
  readonly googlePlacesApiKey: string;

  // Mailjet
  readonly mailjetApiKey: string;
  readonly mailjetApiSecret: string;
  readonly mailjetSandboxMode: boolean;
  readonly mailjetDevModeEmail: string | null;

  // Postmark
  readonly postmarkServerToken: string;

  // URLs
  readonly backOfficeUrl: string;
  readonly adminInvitationRegisterUrlWithParam: string;

  // Super Admin
  readonly superAdminLogin: string;
  readonly superAdminPassword: string;

  // PgBoss Dashboard (read-only DB user)
  readonly dbUserDashboardPgboss: string;
  readonly dbPasswordDashboardPgboss: string;

  constructor() {
    const config = this.buildConfig();
    this.nodeEnv = config.NODE_ENV;
    this.port = config.PORT;
    this.logLevel = config.LOG_LEVEL;
    this.projectName = config.PROJECT_NAME;
    this.gcpProjectId = config.GCP_PROJECT_ID;

    // Database
    this.autoMigration = config.AUTO_MIGRATION;
    this.logSql = config.LOG_SQL;
    this.dbName = config.DB_NAME;
    this.dbHost = config.DB_HOST;
    this.dbPort = config.DB_PORT;
    this.dbUser = config.DB_USER;
    this.dbPassword = config.DB_PASSWORD;
    this.dbSocketConnection = config.DB_SOCKET_CONNECTION;
    const encodedPassword = encodeURIComponent(this.dbPassword);
    if (this.dbSocketConnection) {
      this.dbUrl = `postgresql://${this.dbUser}:${encodedPassword}@/${this.dbName}?host=/cloudsql/${this.dbHost}`;
    } else {
      this.dbUrl = `postgresql://${this.dbUser}:${encodedPassword}@${this.dbHost}:${this.dbPort}/${this.dbName}`;
    }

    // JWT
    this.accessTokenSecret = config.ACCESS_TOKEN_SECRET;
    this.accessTokenExpiration = config.ACCESS_TOKEN_EXPIRATION;
    this.refreshTokenSecret = config.REFRESH_TOKEN_SECRET;
    this.refreshTokenExpiration = config.REFRESH_TOKEN_EXPIRATION;
    this.accountTokenSecret = config.ACCOUNT_TOKEN_SECRET;
    this.accountTokenExpiration = config.ACCOUNT_TOKEN_EXPIRATION;

    // SMTP
    this.smtpUrl = config.SMTP_URL;
    this.fromEmail = config.FROM_EMAIL;
    this.emailSend = config.EMAIL_SEND;

    // Google Cloud Storage
    this.googleCloudStorageMediaBucketName = config.GOOGLE_CLOUD_STORAGE_MEDIA_BUCKET_NAME;
    this.googleCloudStoragePrivateBucketName = config.GOOGLE_CLOUD_STORAGE_PRIVATE_BUCKET_NAME;

    // Google Places
    this.googlePlacesApiKey = config.GOOGLE_PLACES_API_KEY;

    // Mailjet
    this.mailjetApiKey = config.MAILJET_API_KEY;
    this.mailjetApiSecret = config.MAILJET_API_SECRET;
    this.mailjetSandboxMode = config.MAILJET_SANDBOX_MODE;
    this.mailjetDevModeEmail = config.MAILJET_DEV_MODE_EMAIL;

    // Postmark
    this.postmarkServerToken = config.POSTMARK_SERVER_TOKEN;

    // URLs
    this.adminInvitationRegisterUrlWithParam = config.ADMIN_INVITATION_REGISTER_URL_WITH_PARAM;

    // Super Admin
    this.superAdminLogin = config.SUPERADMIN_LOGIN;
    this.superAdminPassword = config.SUPERADMIN_PASSWORD;

    // PgBoss Dashboard
    this.dbUserDashboardPgboss = config.DB_USER_DASHBOARD_PGBOSS;
    this.dbPasswordDashboardPgboss = config.DB_PASSWORD_DASHBOARD_PGBOSS;
  }

  private ConfigParser = z.object({
    NODE_ENV: z.string().default('development'),
    PORT: parseNumber(z.number()).default(8080),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    PROJECT_NAME: z.string().default('starter'),
    GCP_PROJECT_ID: z.string().optional(),

    // Database
    LOG_SQL: parseBoolean(z.boolean()).default(false),
    AUTO_MIGRATION: parseBoolean(z.boolean()).default(false),
    DB_NAME: z.string(),
    DB_HOST: z.string(),
    DB_PORT: parseNumber(z.number()),
    DB_USER: z.string(),
    DB_PASSWORD: z.string(),
    DB_SOCKET_CONNECTION: parseBoolean(z.boolean()).default(false),

    // JWT
    ACCESS_TOKEN_SECRET: z.string(),
    ACCESS_TOKEN_EXPIRATION: parseNumber(z.number()).default(1800),
    REFRESH_TOKEN_SECRET: z.string(),
    REFRESH_TOKEN_EXPIRATION: parseNumber(z.number()).default(604800),
    ACCOUNT_TOKEN_SECRET: z.string(),
    ACCOUNT_TOKEN_EXPIRATION: parseNumber(z.number()).default(1800),

    // SMTP
    SMTP_URL: z.string().default('smtp://localhost:1025'),
    FROM_EMAIL: z.string().default('no-reply@example.com'),
    EMAIL_SEND: parseBoolean(z.boolean()).default(false),

    // Google Cloud Storage
    GOOGLE_CLOUD_STORAGE_MEDIA_BUCKET_NAME: z.string(),
    GOOGLE_CLOUD_STORAGE_PRIVATE_BUCKET_NAME: z.string(),

    // Google Places
    GOOGLE_PLACES_API_KEY: z.string(),

    // Mailjet
    MAILJET_API_KEY: z.string().default(''),
    MAILJET_API_SECRET: z.string().default(''),
    MAILJET_SANDBOX_MODE: parseBoolean(z.boolean()).default(false),
    MAILJET_DEV_MODE_EMAIL: z.string().nullable().default(null),

    // Postmark
    POSTMARK_SERVER_TOKEN: z.string().min(1, 'POSTMARK_SERVER_TOKEN is required'),

    // URLs
    ADMIN_INVITATION_REGISTER_URL_WITH_PARAM: z
      .string()
      .default('http://localhost:3001/register-invitation?invitationId='),

    // Super Admin
    SUPERADMIN_LOGIN: z.string().default('admin'),
    SUPERADMIN_PASSWORD: z.string().default('admin'),

    // PgBoss Dashboard (read-only DB user)
    DB_USER_DASHBOARD_PGBOSS: z.string().default(''),
    DB_PASSWORD_DASHBOARD_PGBOSS: z.string().default(''),
  });

  /**
   * Build and validate environment configuration
   *
   * ⚠️ EXCEPTION: Uses console.error instead of Logger
   * Reason: EnvConfig is required by Logger, so Logger doesn't exist yet
   * when EnvConfig is instantiated (chicken-egg problem).
   * This is an acceptable exception for critical bootstrap errors.
   */
  private buildConfig() {
    try {
      return this.ConfigParser.parse(process.env);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('❌ CRITICAL: Error while parsing environment variables');
      if (error instanceof z.ZodError) {
        // eslint-disable-next-line no-console
        console.error('Missing or invalid environment variables:');
        error.errors.forEach((err) => {
          // eslint-disable-next-line no-console
          console.error(`  - ${err.path.join('.')}: ${err.message}`);
        });
      } else if (error instanceof Error) {
        // eslint-disable-next-line no-console
        console.error(error.message);
      }
      // eslint-disable-next-line no-console
      console.error('💡 Please check your .env file configuration');
      throw error; // Fail fast - app cannot start without valid config
    }
  }
}
