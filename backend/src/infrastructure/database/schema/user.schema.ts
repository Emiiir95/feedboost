import { EntitySchema } from 'typeorm';

import { RoleType, UserInterface } from '@/domain/entities/user/user.entity.interface';

export const UserSchema = new EntitySchema<UserInterface>({
  name: 'user',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    email: {
      type: 'varchar',
      length: '255',
      unique: true,
      nullable: false,
    },
    password: {
      type: 'varchar',
      length: '255',
      nullable: false,
    },
    role: {
      type: 'enum',
      enum: RoleType,
      nullable: false,
    },
    permissions: {
      type: 'text',
      array: true,
      nullable: false,
      default: () => "'{}'",
    },
    firstName: {
      name: 'first_name',
      type: 'varchar',
      nullable: false,
    },
    lastName: {
      name: 'last_name',
      type: 'varchar',
      nullable: false,
    },
    phoneNumber: {
      name: 'phone_number',
      type: 'varchar',
      nullable: true,
    },
    newsletter: {
      type: 'boolean',
      nullable: false,
      default: false,
    },
    termsOfUseAcceptationDate: {
      name: 'terms_of_use_acceptation_date',
      type: 'date',
      nullable: true,
    },
    stripeCustomerId: {
      name: 'stripe_customer_id',
      type: 'varchar',
      nullable: true,
    },
    emailVerified: {
      name: 'email_verified',
      type: 'boolean',
      nullable: false,
      default: false,
    },
    billingAddress: {
      name: 'billing_address',
      type: 'varchar',
      nullable: true,
    },
    billingAddressComplement: {
      name: 'billing_address_complement',
      type: 'varchar',
      nullable: true,
    },
    billingCity: {
      name: 'billing_city',
      type: 'varchar',
      nullable: true,
    },
    billingPostalCode: {
      name: 'billing_postal_code',
      type: 'varchar',
      nullable: true,
    },
    billingCountry: {
      name: 'billing_country',
      type: 'varchar',
      nullable: true,
    },
    preferredLanguage: {
      name: 'preferred_language',
      type: 'varchar',
      nullable: false,
      default: "''",
    },
    lastLoginAt: {
      name: 'last_login_at',
      type: 'timestamp with time zone',
      nullable: true,
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamp with time zone',
      createDate: true,
    },
    updatedAt: {
      name: 'updated_at',
      type: 'timestamp with time zone',
      updateDate: true,
    },
  },
  relations: {
    userTokens: {
      type: 'one-to-many',
      target: 'user_token',
      nullable: false,
      inverseSide: 'user',
      cascade: true,
    },
  },
});
