-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('mercadopago', 'bank_transfer');

-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "bank_transfer_enabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "bank_transfer_instructions_markdown" TEXT;

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "bank_transfer_approved_at" TIMESTAMP(3),
ADD COLUMN     "bank_transfer_receipt_path" TEXT,
ADD COLUMN     "bank_transfer_receipt_uploaded_at" TIMESTAMP(3),
ADD COLUMN     "payment_method" "PaymentMethod" NOT NULL DEFAULT 'mercadopago';
