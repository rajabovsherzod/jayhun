-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "deposit_amount" DECIMAL(12,2),
ADD COLUMN     "deposit_paid" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "remaining_amount" DECIMAL(12,2);
