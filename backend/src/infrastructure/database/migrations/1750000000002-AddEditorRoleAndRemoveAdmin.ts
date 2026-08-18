import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEditorRoleAndRemoveAdmin1750000000002 implements MigrationInterface {
  name = 'AddEditorRoleAndRemoveAdmin1750000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add EDITOR to role enum
    await queryRunner.query(`ALTER TYPE "public"."role_enum" ADD VALUE IF NOT EXISTS 'EDITOR'`);

    // Ensure admin=true users have role=ADMIN
    await queryRunner.query(`UPDATE "user" SET "role" = 'ADMIN' WHERE "admin" = true AND "role" != 'ADMIN'`);

    // Ensure admin=false users with role=ADMIN are corrected
    await queryRunner.query(`UPDATE "user" SET "role" = 'USER' WHERE "admin" = false AND "role" = 'ADMIN'`);

    // Drop admin column from user table
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "admin"`);

    // Add role column to invitation table
    await queryRunner.query(
      `ALTER TABLE "invitation" ADD COLUMN "role" character varying(20) NOT NULL DEFAULT 'ADMIN'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove role column from invitation table
    await queryRunner.query(`ALTER TABLE "invitation" DROP COLUMN "role"`);

    // Re-add admin column to user table
    await queryRunner.query(`ALTER TABLE "user" ADD COLUMN "admin" boolean NOT NULL DEFAULT false`);

    // Set admin=true for ADMIN role users
    await queryRunner.query(`UPDATE "user" SET "admin" = true WHERE "role" = 'ADMIN'`);

    // Note: Cannot remove enum values in PostgreSQL, EDITOR will remain in the enum
  }
}
