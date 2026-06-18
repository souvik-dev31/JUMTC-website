-- Add QR payment fields to statera_payments table
ALTER TABLE "statera_payments"
  ADD COLUMN IF NOT EXISTS "qrTransactionId" TEXT,
  ADD COLUMN IF NOT EXISTS "approvedAt" TIMESTAMP(3);

-- Create statera_settings table (singleton row for global event settings)
CREATE TABLE IF NOT EXISTS "statera_settings" (
  "id"          TEXT NOT NULL DEFAULT 'statera',
  "paymentMode" TEXT NOT NULL DEFAULT 'PG',
  "qrImageUrl"  TEXT,
  "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT now(),
  CONSTRAINT "statera_settings_pkey" PRIMARY KEY ("id")
);

-- Seed the singleton row if it doesn't exist yet
INSERT INTO "statera_settings" ("id", "paymentMode", "updatedAt")
VALUES ('statera', 'PG', now())
ON CONFLICT ("id") DO NOTHING;
