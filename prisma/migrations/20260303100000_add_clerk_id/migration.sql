-- AlterTable: Add clerkId to statera_participants and make password optional
ALTER TABLE "statera_participants" ADD COLUMN "clerkId" TEXT;

-- CreateIndex: Unique index on clerkId
CREATE UNIQUE INDEX "statera_participants_clerkId_key" ON "statera_participants"("clerkId");

-- Make password column have a default (for new Clerk-based registrations)
ALTER TABLE "statera_participants" ALTER COLUMN "password" SET DEFAULT '';
