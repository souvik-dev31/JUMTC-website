-- Add settlement fields to statera_payments table
ALTER TABLE "statera_payments" ADD COLUMN IF NOT EXISTS "settlementStatus" TEXT;
ALTER TABLE "statera_payments" ADD COLUMN IF NOT EXISTS "settlementId" TEXT;
ALTER TABLE "statera_payments" ADD COLUMN IF NOT EXISTS "settlementAmount" INTEGER;
ALTER TABLE "statera_payments" ADD COLUMN IF NOT EXISTS "settlementUtr" TEXT;
ALTER TABLE "statera_payments" ADD COLUMN IF NOT EXISTS "settledAt" TIMESTAMP(3);
