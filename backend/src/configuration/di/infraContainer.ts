/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ContainerModule, interfaces } from 'inversify';

import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { DatabaseTransactionInterface } from '@/domain/interfaces/repositories/databaseTransaction.interface';
import { ClientDatabaseInterface } from '@/infrastructure/database/clientDatabase/clientDatabase.interface';
import { GoogleCloudStorageInterface } from '@/infrastructure/googleCloudStorage/googleCloudStorage.interface';
import { GooglePlacesInfrastructureInterface } from '@/infrastructure/googlePlaces/googlePlaces.interface';
import { TemplateMailerInterface } from '@/infrastructure/mailer/templateMailer.interface';
import { PgBossClientInterface } from '@/infrastructure/pgboss/pgboss.interface';
import { ReactPdfRendererInterface } from '@/infrastructure/reactPdf/reactPdfRenderer.interface';

import { ClientDatabase } from '@/infrastructure/database/clientDatabase/clientDatabase';
import { DatabaseTransaction } from '@/infrastructure/database/databaseTransaction/databaseTransaction';
import { GoogleCloudStorage } from '@/infrastructure/googleCloudStorage/googleCloudStorage';
import { GooglePlacesInfrastructure } from '@/infrastructure/googlePlaces/googlePlaces';
import { PostmarkTemplateMailer } from '@/infrastructure/mailer/providers/postmark/postmarkTemplateMailer';
import { PgBossClient } from '@/infrastructure/pgboss/pgboss';
import { ReactPdfRenderer } from '@/infrastructure/reactPdf/reactPdfRenderer';

import { TYPES } from './types';

const infraContainer = new ContainerModule((bind: interfaces.Bind) => {
  bind<ClientDatabaseInterface>(TYPES.ClientDatabase).to(ClientDatabase).inSingletonScope();
  bind<DatabaseTransactionInterface>(TYPES.DatabaseTransaction).to(DatabaseTransaction).inSingletonScope();

  // PgBossClient with optional logger
  bind<PgBossClientInterface>(TYPES.PgBossClient)
    .toDynamicValue((context: interfaces.Context) => {
      const logger = context.container.get<LoggerInterface>(TYPES.Logger);
      return new PgBossClient(logger);
    })
    .inSingletonScope();

  bind<GoogleCloudStorageInterface>(TYPES.GoogleCloudStorage).to(GoogleCloudStorage);

  // GooglePlaces
  bind<GooglePlacesInfrastructureInterface>(TYPES.GooglePlaces)
    .toDynamicValue((context: interfaces.Context) => {
      const envConfig = context.container.get<EnvConfigInterface>(TYPES.EnvConfig);
      const logger = context.container.get<LoggerInterface>(TYPES.Logger);

      return new GooglePlacesInfrastructure(
        {
          apiKey: envConfig.googlePlacesApiKey,
        },
        logger,
      );
    })
    .inSingletonScope();

  // ReactPdfRenderer - @react-pdf/renderer
  bind<ReactPdfRendererInterface>(TYPES.ReactPdfRenderer).to(ReactPdfRenderer).inSingletonScope();

  // TemplateMailer - Postmark
  bind<TemplateMailerInterface>(TYPES.TemplateMailer)
    .toDynamicValue((context: interfaces.Context) => {
      const envConfig = context.container.get<EnvConfigInterface>(TYPES.EnvConfig);
      const logger = context.container.get<LoggerInterface>(TYPES.Logger);

      return new PostmarkTemplateMailer(
        {
          serverToken: envConfig.postmarkServerToken,
          fromEmail: envConfig.fromEmail,
          emailSend: envConfig.emailSend,
        },
        logger,
      );
    })
    .inSingletonScope();
});

export { infraContainer };
