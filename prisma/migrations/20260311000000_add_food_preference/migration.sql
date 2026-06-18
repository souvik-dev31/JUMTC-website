-- Add food preference column to statera_participants (nullable, no default)
ALTER TABLE "statera_participants" ADD COLUMN IF NOT EXISTS "foodPreference" TEXT;
