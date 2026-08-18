import { getHonoApp } from '@/entrypoints/api/loader/getHonoApp';

import { authLoginRoute } from './authLogin';
import { authRefreshRoute } from './authRefresh';
import { authRegisterRoute } from './authRegister';
import { authResendValidationEmailRoute } from './authResendValidationEmail';
import { authResetPasswordRoute } from './authResetPassword';
import { authResetPasswordRequestRoute } from './authResetPasswordRequest';
import { authValidateAccountRoute } from './authValidateAccount';
import { blogpostGetAllRoute } from './blogpostGetAll';
import { blogpostGetOneRoute } from './blogpostGetOne';
import { contactSendRoute } from './contactSend';
import { editorialGetOneRoute } from './editorialGetOne';
import { healthcheckRoute } from './healthcheck';
import { invitationGetOneRoute } from './invitationGetOne';
import { invitationRegisterRoute } from './invitationRegister';
import { placeAutocompleteRoute } from './placeAutocomplete';
import { placeDetailsRoute } from './placeDetails';

const publicRouter = getHonoApp();

publicRouter
  .route('/auth', authLoginRoute)
  .route('/auth', authRegisterRoute)
  .route('/auth', authRefreshRoute)
  .route('/auth', authResetPasswordRoute)
  .route('/auth', authResetPasswordRequestRoute)
  .route('/auth', authValidateAccountRoute)
  .route('/auth', authResendValidationEmailRoute)

  // Blogpost routes
  .route('/blogpost', blogpostGetAllRoute)
  .route('/blogpost', blogpostGetOneRoute)

  // Contact routes
  .route('/contact', contactSendRoute)

  // Other routes
  .route('/editorial', editorialGetOneRoute)

  // Place routes
  .route('/place', placeAutocompleteRoute)
  .route('/place', placeDetailsRoute)

  // Invitation routes
  .route('/invitation', invitationGetOneRoute)
  .route('/invitation', invitationRegisterRoute)

  // Healthcheck routes
  .route('/healthcheck', healthcheckRoute);

export { publicRouter };
