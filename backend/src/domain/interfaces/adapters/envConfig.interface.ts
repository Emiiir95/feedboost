export interface EnvConfigInterface {
  nodeEnv: string;
  port: number;
  logLevel: string;
  projectName: string;
  gcpProjectId?: string;
  autoMigration: boolean;
  logSql: boolean;

  // Database
  dbName: string;
  dbHost: string;
  dbPort: number;
  dbUser: string;
  dbPassword: string;
  dbUrl: string;
  dbSocketConnection: boolean;

  // Database - PgBoss Dashboard (read-only user)
  dbUserDashboardPgboss: string;
  dbPasswordDashboardPgboss: string;

  // JWT
  accessTokenSecret: string;
  accessTokenExpiration: number;
  refreshTokenSecret: string;
  refreshTokenExpiration: number;
  accountTokenSecret: string;
  accountTokenExpiration: number;

  // SMTP
  smtpUrl: string;
  fromEmail: string;
  emailSend: boolean;

  // Google Cloud Storage
  googleCloudStorageMediaBucketName: string;
  googleCloudStoragePrivateBucketName: string;

  // Google Places
  googlePlacesApiKey: string;

  // Mailjet
  mailjetApiKey: string;
  mailjetApiSecret: string;
  mailjetSandboxMode: boolean;
  mailjetDevModeEmail: string | null;

  // Postmark
  postmarkServerToken: string;

  // URLs
  backOfficeUrl: string;
  adminInvitationRegisterUrlWithParam: string;

  // Super Admin
  superAdminLogin: string;
  superAdminPassword: string;
}
