CREATE TYPE "DocumentType" AS ENUM ('dni', 'passport', 'other');
CREATE TYPE "GenderType" AS ENUM ('male', 'female', 'other');
CREATE TYPE "ProfileCompletionStatus" AS ENUM ('pending', 'completed');

ALTER TABLE "user_profiles"
ADD COLUMN "first_name" TEXT,
ADD COLUMN "last_name" TEXT,
ADD COLUMN "document_type" "DocumentType",
ADD COLUMN "document_number" TEXT,
ADD COLUMN "gender" "GenderType",
ADD COLUMN "emergency_contact_name" TEXT,
ADD COLUMN "emergency_contact_relationship" TEXT,
ADD COLUMN "emergency_contact_phone" TEXT,
ADD COLUMN "emergency_contact_status" "ProfileCompletionStatus" NOT NULL DEFAULT 'pending',
ADD COLUMN "medical_certificate_status" "ProfileCompletionStatus" NOT NULL DEFAULT 'pending',
ADD COLUMN "medical_certificate_path" TEXT,
ADD COLUMN "medical_certificate_url" TEXT,
ADD COLUMN "medical_certificate_uploaded_at" TIMESTAMP(3),
ADD COLUMN "medical_certificate_original_name" TEXT,
ADD COLUMN "medical_certificate_mime_type" TEXT;

UPDATE "user_profiles"
SET
  "document_number" = COALESCE("document_number", "dni"),
  "document_type" = CASE
    WHEN "document_type" IS NOT NULL THEN "document_type"
    WHEN "dni" IS NOT NULL THEN 'dni'::"DocumentType"
    ELSE NULL
  END,
  "first_name" = COALESCE("first_name", split_part(trim(COALESCE("name", '')), ' ', 1)),
  "last_name" = COALESCE(
    "last_name",
    NULLIF(
      trim(
        regexp_replace(trim(COALESCE("name", '')), '^[^[:space:]]+[[:space:]]*', '')
      ),
      ''
    )
  )
WHERE
  "dni" IS NOT NULL
  OR "name" IS NOT NULL;
