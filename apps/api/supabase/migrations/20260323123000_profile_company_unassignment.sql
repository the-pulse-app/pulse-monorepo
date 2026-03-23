ALTER TABLE "user_profiles"
ADD COLUMN "unassigned_at" TIMESTAMP(3);

CREATE INDEX "user_profiles_company_id_unassigned_at_idx"
ON "user_profiles"("company_id", "unassigned_at");
