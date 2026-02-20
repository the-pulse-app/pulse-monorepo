-- DropIndex
DROP INDEX "accounts_user_id_organization_id_external_user_id_account_t_key";

-- AlterTable
ALTER TABLE "order_items" ADD COLUMN     "received_from_name" TEXT,
ADD COLUMN     "user_id" UUID;

-- CreateTable
CREATE TABLE "order_item_transfer_logs" (
    "id" UUID NOT NULL,
    "order_item_id" UUID NOT NULL,
    "from_user_id" UUID NOT NULL,
    "to_user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_item_transfer_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "order_item_transfer_logs_order_item_id_idx" ON "order_item_transfer_logs"("order_item_id");

-- CreateIndex
CREATE INDEX "order_items_user_id_idx" ON "order_items"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_user_id_account_type_key" ON "accounts"("user_id", "account_type");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_external_user_id_account_type_key" ON "accounts"("external_user_id", "account_type");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_organization_id_account_type_key" ON "accounts"("organization_id", "account_type");

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_item_transfer_logs" ADD CONSTRAINT "order_item_transfer_logs_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "order_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_item_transfer_logs" ADD CONSTRAINT "order_item_transfer_logs_from_user_id_fkey" FOREIGN KEY ("from_user_id") REFERENCES "user_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_item_transfer_logs" ADD CONSTRAINT "order_item_transfer_logs_to_user_id_fkey" FOREIGN KEY ("to_user_id") REFERENCES "user_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
