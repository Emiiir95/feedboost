import { ContainerModule, interfaces } from 'inversify';

// Interfaces
import { I18nInterface } from '@/application/i18n/i18n.interface';
import { EnvConfigInterface } from '@/domain/interfaces/adapters/envConfig.interface';
import { JobDispatcherInterface } from '@/domain/interfaces/adapters/jobDispatcher.interface';
import { MailSenderInterface } from '@/domain/interfaces/adapters/mailSender.interface';
import { ObjectStorageInterface } from '@/domain/interfaces/adapters/objectStorage.interface';
import { PlaceAdapterInterface } from '@/domain/interfaces/adapters/place.interface';
import { QueueManagerInterface } from '@/domain/interfaces/adapters/queueManager.interface';
import { LoggerInterface } from '@/domain/interfaces/logger/logger.interface';
import { BlogpostRepositoryInterface } from '@/domain/interfaces/repositories/blogpost.repository.interface';
import { EditorialRepositoryInterface } from '@/domain/interfaces/repositories/editorial.repository.interface';
import { InvitationRepositoryInterface } from '@/domain/interfaces/repositories/invitation.repository.interface';
import { PictureRepositoryInterface } from '@/domain/interfaces/repositories/picture.repository.interface';
import { UserRepositoryInterface } from '@/domain/interfaces/repositories/user.repository.interface';
import { UserTokenRepositoryInterface } from '@/domain/interfaces/repositories/userToken.repository.interface';

// Adapters
import { EnvConfig } from '@/adapters/envConfig/envConfig';
import { JobDispatcher } from '@/adapters/jobDispatcher/jobDispatcher';
import { Logger } from '@/adapters/logger/logger';
import { MailSender } from '@/adapters/mailSender/mailSender';
import { ObjectStorage } from '@/adapters/objectStorage/objectStorage';
import { PlaceAdapter } from '@/adapters/place/place.adapter';
import { QueueManager } from '@/adapters/queueManager/queueManager';
import { BlogpostRepository } from '@/adapters/repositories/blogpostRepository/blogpost.repository';
import { EditorialRepository } from '@/adapters/repositories/editorialRepository/editorial.repository';
import { InvitationRepository } from '@/adapters/repositories/invitationRepository/invitation.repository';
import { PictureRepository } from '@/adapters/repositories/pictureRepository/picture.repository';
import { UserRepository } from '@/adapters/repositories/userRepository/user.repository';
import { UserTokenRepository } from '@/adapters/repositories/userTokenRepository/userToken.repository';
import { i18n } from '@/application/i18n/i18n';

import { TYPES } from './types';

const adaptersContainer = new ContainerModule((bind: interfaces.Bind) => {
  // Repositories
  bind<UserRepositoryInterface>(TYPES.UserRepository).to(UserRepository);
  bind<UserTokenRepositoryInterface>(TYPES.UserTokenRepository).to(UserTokenRepository);
  bind<BlogpostRepositoryInterface>(TYPES.BlogpostRepository).to(BlogpostRepository);
  bind<EditorialRepositoryInterface>(TYPES.EditorialRepository).to(EditorialRepository);
  bind<PictureRepositoryInterface>(TYPES.PictureRepository).to(PictureRepository);
  bind<InvitationRepositoryInterface>(TYPES.InvitationRepository).to(InvitationRepository);

  // Adapters
  bind<MailSenderInterface>(TYPES.MailSender).to(MailSender);
  bind<ObjectStorageInterface>(TYPES.ObjectStorage).to(ObjectStorage);
  bind<PlaceAdapterInterface>(TYPES.PlaceAdapter).to(PlaceAdapter);

  // Queue Adapters
  bind<QueueManagerInterface>(TYPES.QueueManager).to(QueueManager).inSingletonScope();
  bind<JobDispatcherInterface>(TYPES.JobDispatcher).to(JobDispatcher).inSingletonScope();

  // Global services
  bind<LoggerInterface>(TYPES.Logger).to(Logger).inSingletonScope();
  bind<EnvConfigInterface>(TYPES.EnvConfig).to(EnvConfig).inSingletonScope();
  bind<I18nInterface>(TYPES.I18n).toConstantValue(i18n);
});

export { adaptersContainer };
