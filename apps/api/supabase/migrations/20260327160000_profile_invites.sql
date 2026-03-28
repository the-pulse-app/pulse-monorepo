ALTER TABLE "user_profiles"
ALTER COLUMN "user_id" DROP NOT NULL;

ALTER TABLE "user_profiles"
ADD COLUMN "invite_email" TEXT,
ADD COLUMN "invited_by_user_id" UUID,
ADD COLUMN "claimed_at" TIMESTAMP(3);

CREATE INDEX "user_profiles_invite_email_idx"
ON "user_profiles"("invite_email");

CREATE UNIQUE INDEX "user_profiles_pending_invite_scope_key"
ON "user_profiles"("invite_email", "type", "company_id")
WHERE "invite_email" IS NOT NULL
  AND "user_id" IS NULL
  AND "claimed_at" IS NULL
  AND "status" = 'pending'
  AND "unassigned_at" IS NULL;
