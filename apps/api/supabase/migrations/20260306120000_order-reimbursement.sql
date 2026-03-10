ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'reimbursed';

ALTER TABLE "orders"
ADD COLUMN "mercado_pago_payment_id" TEXT,
ADD COLUMN "reimbursed_at" TIMESTAMP(3),
ADD COLUMN "reimbursed_amount" INTEGER,
ADD COLUMN "reimbursed_service_amount" INTEGER;
