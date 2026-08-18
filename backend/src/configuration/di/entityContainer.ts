import { ContainerModule, interfaces } from 'inversify';

import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';
import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';
import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';
import { UserInterface } from '@/domain/entities/user/user.entity.interface';
import { UserTokenInterface } from '@/domain/entities/userToken/userToken.entity.interface';

import { Blogpost } from '@/domain/entities/blogpost/blogpost.entity';
import { Editorial } from '@/domain/entities/editorial/editorial.entity';
import { Picture } from '@/domain/entities/picture/picture.entity';
import { User } from '@/domain/entities/user/user.entity';
import { UserToken } from '@/domain/entities/userToken/userToken.entity';

import { TYPES } from './types';

const entityContainer = new ContainerModule((bind: interfaces.Bind) => {
  bind<UserInterface>(TYPES.UserEntity as interfaces.ServiceIdentifier<UserInterface>).to(
    User as unknown as interfaces.Newable<UserInterface>,
  );
  bind<UserTokenInterface>(TYPES.UserTokenEntity).to(UserToken);
  bind<EditorialInterface>(TYPES.EditorialEntity).to(Editorial);
  bind<BlogpostInterface>(TYPES.BlogpostEntity).to(Blogpost);
  bind<PictureInterface>(TYPES.PictureEntity as interfaces.ServiceIdentifier<PictureInterface>).to(Picture);
});

export { entityContainer };
