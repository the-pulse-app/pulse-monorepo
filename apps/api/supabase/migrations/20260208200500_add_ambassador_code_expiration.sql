-- Add expiration support for ambassador codes
ALTER TABLE "ambassador_activity_codes" ADD COLUMN "expires_at" TIMESTAMP(3);
