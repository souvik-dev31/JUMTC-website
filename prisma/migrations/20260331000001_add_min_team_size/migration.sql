-- Add minTeamSize to Event table
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "minTeamSize" INTEGER NOT NULL DEFAULT 1;
