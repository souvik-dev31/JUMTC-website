-- Add image and date fields to Blog table
ALTER TABLE "Blog" ADD COLUMN IF NOT EXISTS "image" TEXT;
ALTER TABLE "Blog" ADD COLUMN IF NOT EXISTS "date" TEXT;
