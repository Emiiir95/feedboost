import { DataSource } from 'typeorm';

import { BlogpostInterface } from '@/domain/entities/blogpost/blogpost.entity.interface';
import { EditorialInterface } from '@/domain/entities/editorial/editorial.entity.interface';
import { InvitationInterface } from '@/domain/entities/invitation/invitation.entity.interface';
import { PictureInterface } from '@/domain/entities/picture/picture.entity.interface';
import { UserInterface } from '@/domain/entities/user/user.entity.interface';
import { UserTokenInterface } from '@/domain/entities/userToken/userToken.entity.interface';

import {
  BlogpostSchema,
  EditorialSchema,
  InvitationSchema,
  PictureSchema,
  UserSchema,
  UserTokenSchema,
} from '@/infrastructure/database/schema';

export class TestDbService {
  constructor(private dataSource: DataSource) {}

  public close = async (): Promise<void> => {
    await this.dataSource.destroy();
  };

  public clear = async (): Promise<void> => {
    const entities = this.dataSource.entityMetadatas;
    const tableNames = entities
      .map((entity) => {
        // Multi-tenant: include schema name if present
        const schema = entity.schema || 'public';
        return `"${schema}"."${entity.tableName}"`;
      })
      .join(', ');

    await this.dataSource.query(`TRUNCATE ${tableNames} CASCADE;`);
  };

  // User methods
  public persistUser = async (user: UserInterface): Promise<void> => {
    await this.dataSource.getRepository(UserSchema).save(user);
  };

  public getUser = async (id: string): Promise<UserInterface | null> => {
    return this.dataSource.getRepository(UserSchema).findOne({ where: { id } });
  };

  public getUserByEmail = async (email: string): Promise<UserInterface | null> => {
    return this.dataSource.getRepository(UserSchema).findOne({ where: { email } });
  };

  public getAllUsers = async (): Promise<UserInterface[]> => {
    return this.dataSource.getRepository(UserSchema).find();
  };

  // Token methods
  public persistToken = async (token: UserTokenInterface): Promise<void> => {
    await this.dataSource.getRepository(UserTokenSchema).save(token);
  };

  public getToken = async (tokenValue: string): Promise<UserTokenInterface | null> => {
    return this.dataSource.getRepository(UserTokenSchema).findOne({ where: { value: tokenValue } });
  };

  public getTokensByUserId = async (userId: string): Promise<UserTokenInterface[]> => {
    return this.dataSource.getRepository(UserTokenSchema).find({ where: { userId } });
  };

  // Editorial methods
  public persistEditorial = async (editorial: EditorialInterface): Promise<void> => {
    await this.dataSource.getRepository(EditorialSchema).save(editorial);
  };

  public getEditorialByPageAndLang = async (page: string, lang: string): Promise<EditorialInterface | null> => {
    return this.dataSource.getRepository(EditorialSchema).findOne({ where: { page, lang } });
  };

  // Blogpost methods
  public persistBlogpost = async (blogpost: BlogpostInterface): Promise<void> => {
    await this.dataSource.getRepository(BlogpostSchema).save(blogpost);
  };

  public getBlogpost = async (id: string): Promise<BlogpostInterface | null> => {
    return this.dataSource.getRepository(BlogpostSchema).findOne({ where: { id } });
  };

  // Picture methods
  public persistPicture = async (picture: PictureInterface): Promise<void> => {
    await this.dataSource.getRepository(PictureSchema).save(picture);
  };

  public getPicture = async (id: string): Promise<PictureInterface | null> => {
    return this.dataSource.getRepository(PictureSchema).findOne({ where: { id } });
  };

  // Invitation methods
  public persistInvitation = async (invitation: InvitationInterface): Promise<void> => {
    await this.dataSource.getRepository(InvitationSchema).save(invitation);
  };

  public getInvitation = async (id: string): Promise<InvitationInterface | null> => {
    return this.dataSource.getRepository(InvitationSchema).findOne({ where: { id } });
  };

  public getInvitationByEmail = async (email: string): Promise<InvitationInterface | null> => {
    return this.dataSource.getRepository(InvitationSchema).findOne({ where: { email } });
  };

  public getAllInvitations = async (): Promise<InvitationInterface[]> => {
    return this.dataSource.getRepository(InvitationSchema).find();
  };
}
