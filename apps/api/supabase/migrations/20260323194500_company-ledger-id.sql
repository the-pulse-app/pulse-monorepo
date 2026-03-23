ALTER TABLE "companies"
ADD COLUMN "ledger_id" UUID;

UPDATE "companies"
SET "ledger_id" = gen_random_uuid()
WHERE "ledger_id" IS NULL;

ALTER TABLE "companies"
ALTER COLUMN "ledger_id" SET NOT NULL;

CREATE UNIQUE INDEX "companies_ledger_id_key" ON "companies"("ledger_id");
CREATE INDEX "companies_ledger_id_idx" ON "companies"("ledger_id");
