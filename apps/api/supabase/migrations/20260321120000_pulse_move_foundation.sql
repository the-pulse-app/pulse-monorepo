ALTER TYPE "UserProfileType" ADD VALUE IF NOT EXISTS 'employer';

CREATE TYPE "LedgerEntryType" AS ENUM (
  'funding',
  'grant',
  'redemption',
  'expiration_return',
  'manual_adjustment'
);

ALTER TABLE "user_profiles"
ADD COLUMN "ledger_id" UUID,
ADD COLUMN "company_id" UUID;

CREATE UNIQUE INDEX "user_profiles_ledger_id_key" ON "user_profiles"("ledger_id");
CREATE INDEX "user_profiles_ledger_id_idx" ON "user_profiles"("ledger_id");
CREATE INDEX "user_profiles_company_id_idx" ON "user_profiles"("company_id");

CREATE TABLE "companies" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "legal_name" TEXT,
  "tax_id" TEXT,
  "industry" TEXT,
  "employee_count" INTEGER,
  "status" "UserProfileStatus" NOT NULL DEFAULT 'pending',
  "credit_expiration_days_default" INTEGER NOT NULL DEFAULT 60,
  "low_balance_threshold_percent" INTEGER NOT NULL DEFAULT 20,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "companies_tax_id_idx" ON "companies"("tax_id");

CREATE TABLE "ledger_entries" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "ledger_id" UUID NOT NULL,
  "company_id" UUID,
  "profile_id" UUID,
  "type" "LedgerEntryType" NOT NULL,
  "amount" INTEGER NOT NULL,
  "reference_type" TEXT,
  "reference_id" TEXT,
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ledger_entries_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ledger_entries_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ledger_entries_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "user_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "ledger_entries_ledger_id_idx" ON "ledger_entries"("ledger_id");
CREATE INDEX "ledger_entries_company_id_idx" ON "ledger_entries"("company_id");
CREATE INDEX "ledger_entries_profile_id_idx" ON "ledger_entries"("profile_id");
CREATE INDEX "ledger_entries_reference_type_reference_id_idx" ON "ledger_entries"("reference_type", "reference_id");

ALTER TABLE "user_profiles"
ADD CONSTRAINT "user_profiles_company_id_fkey"
FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
