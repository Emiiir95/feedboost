import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddInvitationTable1750000000001 implements MigrationInterface {
  name = 'AddInvitationTable1750000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "invitation" (
        "id" uuid NOT NULL,
        "email" character varying(255) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "uq__invitation-email__b770e2f6" UNIQUE ("email"),
        CONSTRAINT "pk__invitation-id__47270406" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "invitation_email_idx" ON "invitation" ("email")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."invitation_email_idx"`);
    await queryRunner.query(`DROP TABLE "invitation"`);
  }
}
