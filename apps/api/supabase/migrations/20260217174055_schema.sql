-- DropIndex
DROP INDEX "accounts_user_id_account_type_key";

-- DropIndex
DROP INDEX "accounts_external_user_id_account_type_key";

-- DropIndex
DROP INDEX "accounts_organization_id_account_type_key";

-- CreateIndex
CREATE UNIQUE INDEX "accounts_user_id_organization_id_external_user_id_account_t_key" ON "accounts"("user_id", "organization_id", "external_user_id", "account_type");
