import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSetup1750000000000 implements MigrationInterface {
  name = 'InitialSetup1750000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Role enum
    await queryRunner.query(`
      CREATE TYPE "public"."role_enum" AS ENUM('USER', 'ADMIN')
    `);

    // User table
    await queryRunner.query(`
      CREATE TABLE "user" (
        "id" uuid NOT NULL,
        "email" character varying(255) NOT NULL,
        "password" character varying(255) NOT NULL,
        "admin" boolean NOT NULL,
        "email_verified" boolean NOT NULL DEFAULT false,
        "role" "public"."role_enum" NOT NULL,
        "first_name" character varying NOT NULL,
        "last_name" character varying NOT NULL,
        "phone_number" character varying,
        "newsletter" boolean NOT NULL DEFAULT false,
        "terms_of_use_acceptation_date" date,
        "stripe_customer_id" character varying,
        "billing_address" character varying,
        "billing_address_complement" character varying,
        "billing_city" character varying,
        "billing_postal_code" character varying,
        "billing_country" character varying,
        "permissions" text[] NOT NULL DEFAULT '{}',
        "preferred_language" character varying NOT NULL DEFAULT '',
        "last_login_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "uq__user-email__fd4cd3ef" UNIQUE ("email"),
        CONSTRAINT "pk__user-id__da1c887e" PRIMARY KEY ("id")
      )
    `);

    // User token table
    await queryRunner.query(`
      CREATE TABLE "user_token" (
        "id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "value" character varying(255) NOT NULL,
        "can_be_refreshed" boolean NOT NULL,
        "token_type" character varying(255) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "expiration_date" TIMESTAMP WITH TIME ZONE NOT NULL,
        CONSTRAINT "uq__user_token-value__5137afa4" UNIQUE ("value"),
        CONSTRAINT "pk__user_token-id__d0f00bd7" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "user_token"
      ADD CONSTRAINT "fk__user_token-user_id__user-id__a6427bb5" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    // Picture table
    await queryRunner.query(`
      CREATE TABLE "picture" (
        "id" uuid NOT NULL,
        "url" text NOT NULL,
        "filename" text NOT NULL,
        "mime_type" text NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "is_public_media" boolean NOT NULL DEFAULT false,
        CONSTRAINT "pk__picture-id__3f905c15" PRIMARY KEY ("id")
      )
    `);

    // Blogpost table
    await queryRunner.query(`
      CREATE TYPE "public"."blogpost_status_enum" AS ENUM('DRAFT', 'ACTIVE', 'ARCHIVED')
    `);

    await queryRunner.query(`
      CREATE TABLE "blogpost" (
        "id" uuid NOT NULL,
        "slug" character varying(500) NOT NULL,
        "title" character varying(255) NOT NULL,
        "extract" character varying NOT NULL,
        "content" text NOT NULL,
        "status" "public"."blogpost_status_enum" NOT NULL DEFAULT 'DRAFT',
        "image_url" text,
        "video_url" text,
        "lang" character varying(2) NOT NULL DEFAULT 'fr',
        "tags" text array NOT NULL DEFAULT '{}',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "uq__blogpost-slug__7605ff73" UNIQUE ("slug"),
        CONSTRAINT "pk__blogpost-id__6a1028a2" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "blogpost_status_idx" ON "blogpost" ("status")
    `);

    // Editorial table
    await queryRunner.query(`
      CREATE TABLE "editorial" (
        "page" character varying(100) NOT NULL,
        "lang" character varying(2) NOT NULL DEFAULT 'fr',
        "keys" json,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "editorial_page_lang_unique" UNIQUE ("page", "lang"),
        CONSTRAINT "pk__editorial-page_lang__f68826aa" PRIMARY KEY ("page", "lang")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "editorial_page_lang_idx" ON "editorial" ("page", "lang")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."editorial_page_lang_idx"`);
    await queryRunner.query(`DROP TABLE "editorial"`);
    await queryRunner.query(`DROP INDEX "public"."blogpost_status_idx"`);
    await queryRunner.query(`DROP TABLE "blogpost"`);
    await queryRunner.query(`DROP TYPE "public"."blogpost_status_enum"`);
    await queryRunner.query(`DROP TABLE "picture"`);
    await queryRunner.query(`ALTER TABLE "user_token" DROP CONSTRAINT "fk__user_token-user_id__user-id__a6427bb5"`);
    await queryRunner.query(`DROP TABLE "user_token"`);
    await queryRunner.query(`DROP TABLE "user"`);
    await queryRunner.query(`DROP TYPE "public"."role_enum"`);
  }
}
