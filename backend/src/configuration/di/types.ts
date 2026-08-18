const TYPES = {
  // Entities
  UserEntity: Symbol.for('UserEntity'),
  UserTokenEntity: Symbol.for('UserTokenEntity'),
  EditorialEntity: Symbol.for('EditorialEntity'),
  BlogpostEntity: Symbol.for('BlogpostEntity'),
  PictureEntity: Symbol.for('PictureEntity'),

  // Use Cases - Auth
  LoginUseCase: Symbol.for('LoginUseCase'),
  ResetPasswordUseCase: Symbol.for('ResetPasswordUseCase'),
  RefreshUseCase: Symbol.for('RefreshUseCase'),
  RegisterUseCase: Symbol.for('RegisterUseCase'),
  ValidateAccountUseCase: Symbol.for('ValidateAccountUseCase'),
  ResendValidationEmailUseCase: Symbol.for('ResendValidationEmailUseCase'),

  // Use Cases - User
  GetUserUseCase: Symbol.for('GetUserUseCase'),
  GetAllUsersUseCase: Symbol.for('GetAllUsersUseCase'),
  RemoveAdminRightsUseCase: Symbol.for('RemoveAdminRightsUseCase'),
  UpdateUserUseCase: Symbol.for('UpdateUserUseCase'),

  // Use Cases - Blogpost
  GetBlogpostUseCase: Symbol.for('GetBlogpostUseCase'),
  GetBlogpostsUseCase: Symbol.for('GetBlogpostsUseCase'),
  CreateBlogpostUseCase: Symbol.for('CreateBlogpostUseCase'),
  UpdateBlogpostUseCase: Symbol.for('UpdateBlogpostUseCase'),
  DeleteBlogpostUseCase: Symbol.for('DeleteBlogpostUseCase'),

  // Use Cases - Editorial
  GetEditorialUseCase: Symbol.for('GetEditorialUseCase'),
  UpsertEditorialUseCase: Symbol.for('UpsertEditorialUseCase'),

  // Use Cases - Media
  CreateMediaUseCase: Symbol.for('CreateMediaUseCase'),
  GetAllMediaUseCase: Symbol.for('GetAllMediaUseCase'),
  DeleteMediaUseCase: Symbol.for('DeleteMediaUseCase'),

  // Use Cases - Contact
  SendContactEmailUseCase: Symbol.for('SendContactEmailUseCase'),

  // Use Cases - Invitation
  CreateInvitationUseCase: Symbol.for('CreateInvitationUseCase'),
  GetAllInvitationsUseCase: Symbol.for('GetAllInvitationsUseCase'),
  GetInvitationUseCase: Symbol.for('GetInvitationUseCase'),
  ResendInvitationUseCase: Symbol.for('ResendInvitationUseCase'),
  DeleteInvitationUseCase: Symbol.for('DeleteInvitationUseCase'),
  RegisterInvitationUseCase: Symbol.for('RegisterInvitationUseCase'),

  // Services
  I18n: Symbol.for('I18n'),
  AuthService: Symbol.for('AuthService'),
  StatelessTokenService: Symbol.for('StatelessTokenService'),
  PasswordService: Symbol.for('PasswordService'),
  EnvConfig: Symbol.for('EnvConfig'),
  Logger: Symbol.for('Logger'),
  UserTokenService: Symbol.for('UserTokenService'),

  // Adapters
  MailSender: Symbol.for('MailSender'),
  ObjectStorage: Symbol.for('ObjectStorage'),

  // Repositories
  UserRepository: Symbol.for('UserRepository'),
  UserTokenRepository: Symbol.for('UserTokenRepository'),
  BlogpostRepository: Symbol.for('BlogpostRepository'),
  EditorialRepository: Symbol.for('EditorialRepository'),
  PictureRepository: Symbol.for('PictureRepository'),
  InvitationRepository: Symbol.for('InvitationRepository'),

  // Use Cases - Place
  PlaceAutocompleteUseCase: Symbol.for('PlaceAutocompleteUseCase'),
  GetPlaceDetailsUseCase: Symbol.for('GetPlaceDetailsUseCase'),

  // Adapters - Place
  PlaceAdapter: Symbol.for('PlaceAdapter'),

  // Infra
  ClientDatabase: Symbol.for('ClientDatabase'),
  PgBossClient: Symbol.for('PgBossClient'),
  DatabaseTransaction: Symbol.for('DatabaseTransaction'),
  GoogleCloudStorage: Symbol.for('GoogleCloudStorage'),
  GooglePlaces: Symbol.for('GooglePlaces'),
  ReactPdfRenderer: Symbol.for('ReactPdfRenderer'),
  TemplateMailer: Symbol.for('TemplateMailer'),
  QueueManager: Symbol.for('QueueManager'),
  JobDispatcher: Symbol.for('JobDispatcher'),
};

export { TYPES };
