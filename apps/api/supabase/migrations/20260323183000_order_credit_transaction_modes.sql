ALTER TABLE "orders"
ADD COLUMN "credits_used" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "external_subtotal" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "external_service" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "external_total" INTEGER NOT NULL DEFAULT 0;

UPDATE "orders"
SET
  "external_subtotal" = "subtotal",
  "external_service" = "service",
  "external_total" = "total";
