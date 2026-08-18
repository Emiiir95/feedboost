import { ContainerModule, interfaces } from 'inversify';

import { LoginUseCaseInterface } from '@/application/useCases/auth/login/login.useCase.interface';
import { RefreshUseCaseInterface } from '@/application/useCases/auth/refresh/refresh.useCase.interface';
import { RegisterUseCaseInterface } from '@/application/useCases/auth/register/register.useCase.interface';
import { ResendValidationEmailUseCaseInterface } from '@/application/useCases/auth/resendValidationEmail/resendValidationEmail.useCase.interface';
import { ResetPasswordUseCaseInterface } from '@/application/useCases/auth/resetPassword/resetPassword.useCase.interface';
import { ValidateAccountUseCaseInterface } from '@/application/useCases/auth/validateAccount/validateAccount.useCase.interface';
import { CreateBlogpostUseCaseInterface } from '@/application/useCases/blogpost/createBlogpost/createBlogpost.useCase.interface';
import { DeleteBlogpostUseCaseInterface } from '@/application/useCases/blogpost/deleteBlogpost/deleteBlogpost.useCase.interface';
import { GetBlogpostUseCaseInterface } from '@/application/useCases/blogpost/getBlogpost/getBlogpost.useCase.interface';
import { GetBlogpostsUseCaseInterface } from '@/application/useCases/blogpost/getBlogposts/getBlogposts.useCase.interface';
import { UpdateBlogpostUseCaseInterface } from '@/application/useCases/blogpost/updateBlogpost/updateBlogpost.useCase.interface';
import { SendContactEmailUseCaseInterface } from '@/application/useCases/contact/sendContactEmail/sendContactEmail.useCase.interface';
import { GetEditorialUseCaseInterface } from '@/application/useCases/editorial/getEditorial/getEditorial.useCase.interface';
import { UpsertEditorialUseCaseInterface } from '@/application/useCases/editorial/upsertEditorial/upsertEditorial.useCase.interface';
import { CreateInvitationUseCaseInterface } from '@/application/useCases/invitation/createInvitation/createInvitation.useCase.interface';
import { DeleteInvitationUseCaseInterface } from '@/application/useCases/invitation/deleteInvitation/deleteInvitation.useCase.interface';
import { GetAllInvitationsUseCaseInterface } from '@/application/useCases/invitation/getAllInvitations/getAllInvitations.useCase.interface';
import { GetInvitationUseCaseInterface } from '@/application/useCases/invitation/getInvitation/getInvitation.useCase.interface';
import { RegisterInvitationUseCaseInterface } from '@/application/useCases/invitation/registerInvitation/registerInvitation.useCase.interface';
import { ResendInvitationUseCaseInterface } from '@/application/useCases/invitation/resendInvitation/resendInvitation.useCase.interface';
import { CreateMediaUseCaseInterface } from '@/application/useCases/media/createMedia/createMedia.useCase.interface';
import { DeleteMediaUseCaseInterface } from '@/application/useCases/media/deleteMedia/deleteMedia.useCase.interface';
import { GetAllMediaUseCaseInterface } from '@/application/useCases/media/getAllMedia/getAllMedia.useCase.interface';
import { PlaceAutocompleteUseCaseInterface } from '@/application/useCases/place/autocomplete/placeAutocomplete.useCase.interface';
import { GetPlaceDetailsUseCaseInterface } from '@/application/useCases/place/getPlaceDetails/getPlaceDetails.useCase.interface';
import { GetAllUsersUseCaseInterface } from '@/application/useCases/user/getAllUsers/getAllUsers.useCase.interface';
import { GetUserUseCaseInterface } from '@/application/useCases/user/getUser/getUser.useCase.interface';
import { RemoveAdminRightsUseCaseInterface } from '@/application/useCases/user/removeAdminRights/removeAdminRights.useCase.interface';
import { UpdateUserUseCaseInterface } from '@/application/useCases/user/updateUser/updateUser.useCase.interface';

import { LoginUseCase } from '@/application/useCases/auth/login/login.useCase';
import { RefreshUseCase } from '@/application/useCases/auth/refresh/refresh.useCase';
import { RegisterUseCase } from '@/application/useCases/auth/register/register.useCase';
import { ResendValidationEmailUseCase } from '@/application/useCases/auth/resendValidationEmail/resendValidationEmail.useCase';
import { ResetPasswordUseCase } from '@/application/useCases/auth/resetPassword/resetPassword.useCase';
import { ValidateAccountUseCase } from '@/application/useCases/auth/validateAccount/validateAccount.useCase';
import { CreateBlogpostUseCase } from '@/application/useCases/blogpost/createBlogpost/createBlogpost.useCase';
import { DeleteBlogpostUseCase } from '@/application/useCases/blogpost/deleteBlogpost/deleteBlogpost.useCase';
import { GetBlogpostUseCase } from '@/application/useCases/blogpost/getBlogpost/getBlogpost.useCase';
import { GetBlogpostsUseCase } from '@/application/useCases/blogpost/getBlogposts/getBlogposts.useCase';
import { UpdateBlogpostUseCase } from '@/application/useCases/blogpost/updateBlogpost/updateBlogpost.useCase';
import { SendContactEmailUseCase } from '@/application/useCases/contact/sendContactEmail/sendContactEmail.useCase';
import { GetEditorialUseCase } from '@/application/useCases/editorial/getEditorial/getEditorial.useCase';
import { UpsertEditorialUseCase } from '@/application/useCases/editorial/upsertEditorial/upsertEditorial.useCase';
import { CreateInvitationUseCase } from '@/application/useCases/invitation/createInvitation/createInvitation.useCase';
import { DeleteInvitationUseCase } from '@/application/useCases/invitation/deleteInvitation/deleteInvitation.useCase';
import { GetAllInvitationsUseCase } from '@/application/useCases/invitation/getAllInvitations/getAllInvitations.useCase';
import { GetInvitationUseCase } from '@/application/useCases/invitation/getInvitation/getInvitation.useCase';
import { RegisterInvitationUseCase } from '@/application/useCases/invitation/registerInvitation/registerInvitation.useCase';
import { ResendInvitationUseCase } from '@/application/useCases/invitation/resendInvitation/resendInvitation.useCase';
import { CreateMediaUseCase } from '@/application/useCases/media/createMedia/createMedia.useCase';
import { DeleteMediaUseCase } from '@/application/useCases/media/deleteMedia/deleteMedia.useCase';
import { GetAllMediaUseCase } from '@/application/useCases/media/getAllMedia/getAllMedia.useCase';
import { PlaceAutocompleteUseCase } from '@/application/useCases/place/autocomplete/placeAutocomplete.useCase';
import { GetPlaceDetailsUseCase } from '@/application/useCases/place/getPlaceDetails/getPlaceDetails.useCase';
import { GetAllUsersUseCase } from '@/application/useCases/user/getAllUsers/getAllUsers.useCase';
import { GetUserUseCase } from '@/application/useCases/user/getUser/getUser.useCase';
import { RemoveAdminRightsUseCase } from '@/application/useCases/user/removeAdminRights/removeAdminRights.useCase';
import { UpdateUserUseCase } from '@/application/useCases/user/updateUser/updateUser.useCase';

import { TYPES } from './types';

const useCaseContainer = new ContainerModule((bind: interfaces.Bind) => {
  // Auth
  bind<LoginUseCaseInterface>(TYPES.LoginUseCase).to(LoginUseCase);
  bind<RefreshUseCaseInterface>(TYPES.RefreshUseCase).to(RefreshUseCase);
  bind<RegisterUseCaseInterface>(TYPES.RegisterUseCase).to(RegisterUseCase);
  bind<ResetPasswordUseCaseInterface>(TYPES.ResetPasswordUseCase).to(ResetPasswordUseCase);
  bind<ValidateAccountUseCaseInterface>(TYPES.ValidateAccountUseCase).to(ValidateAccountUseCase);
  bind<ResendValidationEmailUseCaseInterface>(TYPES.ResendValidationEmailUseCase).to(ResendValidationEmailUseCase);

  // User
  bind<GetUserUseCaseInterface>(TYPES.GetUserUseCase).to(GetUserUseCase);
  bind<GetAllUsersUseCaseInterface>(TYPES.GetAllUsersUseCase).to(GetAllUsersUseCase);
  bind<RemoveAdminRightsUseCaseInterface>(TYPES.RemoveAdminRightsUseCase).to(RemoveAdminRightsUseCase);
  bind<UpdateUserUseCaseInterface>(TYPES.UpdateUserUseCase).to(UpdateUserUseCase);

  // Blogpost
  bind<GetBlogpostUseCaseInterface>(TYPES.GetBlogpostUseCase).to(GetBlogpostUseCase);
  bind<GetBlogpostsUseCaseInterface>(TYPES.GetBlogpostsUseCase).to(GetBlogpostsUseCase);
  bind<CreateBlogpostUseCaseInterface>(TYPES.CreateBlogpostUseCase).to(CreateBlogpostUseCase);
  bind<UpdateBlogpostUseCaseInterface>(TYPES.UpdateBlogpostUseCase).to(UpdateBlogpostUseCase);
  bind<DeleteBlogpostUseCaseInterface>(TYPES.DeleteBlogpostUseCase).to(DeleteBlogpostUseCase);

  // Editorial
  bind<GetEditorialUseCaseInterface>(TYPES.GetEditorialUseCase).to(GetEditorialUseCase);
  bind<UpsertEditorialUseCaseInterface>(TYPES.UpsertEditorialUseCase).to(UpsertEditorialUseCase);

  // Media
  bind<CreateMediaUseCaseInterface>(TYPES.CreateMediaUseCase).to(CreateMediaUseCase);
  bind<GetAllMediaUseCaseInterface>(TYPES.GetAllMediaUseCase).to(GetAllMediaUseCase);
  bind<DeleteMediaUseCaseInterface>(TYPES.DeleteMediaUseCase).to(DeleteMediaUseCase);

  // Place
  bind<PlaceAutocompleteUseCaseInterface>(TYPES.PlaceAutocompleteUseCase).to(PlaceAutocompleteUseCase);
  bind<GetPlaceDetailsUseCaseInterface>(TYPES.GetPlaceDetailsUseCase).to(GetPlaceDetailsUseCase);

  // Contact
  bind<SendContactEmailUseCaseInterface>(TYPES.SendContactEmailUseCase).to(SendContactEmailUseCase);

  // Invitation
  bind<CreateInvitationUseCaseInterface>(TYPES.CreateInvitationUseCase).to(CreateInvitationUseCase);
  bind<GetAllInvitationsUseCaseInterface>(TYPES.GetAllInvitationsUseCase).to(GetAllInvitationsUseCase);
  bind<GetInvitationUseCaseInterface>(TYPES.GetInvitationUseCase).to(GetInvitationUseCase);
  bind<ResendInvitationUseCaseInterface>(TYPES.ResendInvitationUseCase).to(ResendInvitationUseCase);
  bind<DeleteInvitationUseCaseInterface>(TYPES.DeleteInvitationUseCase).to(DeleteInvitationUseCase);
  bind<RegisterInvitationUseCaseInterface>(TYPES.RegisterInvitationUseCase).to(RegisterInvitationUseCase);
});

export { useCaseContainer };
