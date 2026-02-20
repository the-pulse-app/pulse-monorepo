-- CreateEnum
CREATE TYPE "DiscountType" AS ENUM ('percent', 'flat', 'none');

-- CreateTable
CREATE TABLE "ambassador_activity_codes" (
    "id" UUID NOT NULL,
    "activity_id" UUID NOT NULL,
    "ambassador_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "discount_type" "DiscountType" NOT NULL,
    "discount_value" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by_user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invalidated_at" TIMESTAMP(3),

    CONSTRAINT "ambassador_activity_codes_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "orders" ADD COLUMN "ambassador_code_id" UUID;
ALTER TABLE "orders" ADD COLUMN "discount_amount" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "ambassador_activity_codes_code_key" ON "ambassador_activity_codes"("code");
CREATE INDEX "ambassador_activity_codes_activity_id_idx" ON "ambassador_activity_codes"("activity_id");
CREATE INDEX "ambassador_activity_codes_ambassador_id_idx" ON "ambassador_activity_codes"("ambassador_id");

-- AddForeignKey
ALTER TABLE "ambassador_activity_codes" ADD CONSTRAINT "ambassador_activity_codes_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ambassador_activity_codes" ADD CONSTRAINT "ambassador_activity_codes_ambassador_id_fkey" FOREIGN KEY ("ambassador_id") REFERENCES "user_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ambassador_activity_codes" ADD CONSTRAINT "ambassador_activity_codes_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "user_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "orders" ADD CONSTRAINT "orders_ambassador_code_id_fkey" FOREIGN KEY ("ambassador_code_id") REFERENCES "ambassador_activity_codes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
