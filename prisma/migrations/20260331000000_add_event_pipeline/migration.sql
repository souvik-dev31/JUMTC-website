-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('INDIVIDUAL', 'TEAM');

-- CreateEnum
CREATE TYPE "PaymentMode" AS ENUM ('PG', 'QR');

-- AlterTable: Add registration pipeline fields to Event
ALTER TABLE "Event"
  ADD COLUMN IF NOT EXISTS "hasRegistration" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "endDate" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "logo" TEXT,
  ADD COLUMN IF NOT EXISTS "eventType" "EventType" NOT NULL DEFAULT 'INDIVIDUAL',
  ADD COLUMN IF NOT EXISTS "maxTeamSize" INTEGER NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS "registrationOpen" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "paymentEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "paymentOpen" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "paymentMode" "PaymentMode" NOT NULL DEFAULT 'PG',
  ADD COLUMN IF NOT EXISTS "paymentAmount" INTEGER,
  ADD COLUMN IF NOT EXISTS "qrImageUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "foodEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "leaderboardEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "boardingPassEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "idCardEnabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "certificateEnabled" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable: event_participants
CREATE TABLE IF NOT EXISTS "event_participants" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "clerkId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "institution" TEXT NOT NULL,
  "institutionName" TEXT,
  "year" TEXT NOT NULL,
  "department" TEXT NOT NULL,
  "foodPreference" TEXT,
  "qrToken" TEXT NOT NULL,
  "teamId" TEXT,
  "isTeamLeader" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "event_participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable: event_payments
CREATE TABLE IF NOT EXISTS "event_payments" (
  "id" TEXT NOT NULL,
  "participantId" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'INR',
  "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "paymentMode" "PaymentMode" NOT NULL DEFAULT 'PG',
  "gatewayOrderId" TEXT,
  "gatewayPaymentId" TEXT,
  "gatewaySignature" TEXT,
  "qrTransactionId" TEXT,
  "paidAt" TIMESTAMP(3),
  "approvedAt" TIMESTAMP(3),
  "settlementStatus" TEXT,
  "settlementId" TEXT,
  "settlementAmount" INTEGER,
  "settlementUtr" TEXT,
  "settledAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "event_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable: event_teams
CREATE TABLE IF NOT EXISTS "event_teams" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "inviteCode" TEXT NOT NULL,
  "leaderId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "event_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable: event_scan_actions
CREATE TABLE IF NOT EXISTS "event_scan_actions" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,

  CONSTRAINT "event_scan_actions_pkey" PRIMARY KEY ("id")
);

-- CreateTable: event_scans
CREATE TABLE IF NOT EXISTS "event_scans" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "participantId" TEXT NOT NULL,
  "actionId" TEXT NOT NULL,
  "scannedBy" TEXT,
  "scannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "event_scans_pkey" PRIMARY KEY ("id")
);

-- CreateTable: event_goals
CREATE TABLE IF NOT EXISTS "event_goals" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "category" TEXT NOT NULL,
  "scoringType" "GoalScoringType" NOT NULL DEFAULT 'FIXED',
  "maxPoints" INTEGER NOT NULL,
  "positionalPoints" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "event_goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable: event_goal_completions
CREATE TABLE IF NOT EXISTS "event_goal_completions" (
  "id" TEXT NOT NULL,
  "goalId" TEXT NOT NULL,
  "teamId" TEXT,
  "participantId" TEXT,
  "points" INTEGER NOT NULL,
  "position" INTEGER,
  "approvedBy" TEXT,
  "note" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "event_goal_completions_pkey" PRIMARY KEY ("id")
);

-- CreateTable: event_bonuses
CREATE TABLE IF NOT EXISTS "event_bonuses" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "teamId" TEXT,
  "participantId" TEXT,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "points" INTEGER NOT NULL,
  "awardedBy" TEXT,
  "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "event_bonuses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "event_participants_qrToken_key" ON "event_participants"("qrToken");
CREATE UNIQUE INDEX IF NOT EXISTS "event_participants_eventId_clerkId_key" ON "event_participants"("eventId", "clerkId");
CREATE UNIQUE INDEX IF NOT EXISTS "event_payments_participantId_key" ON "event_payments"("participantId");
CREATE UNIQUE INDEX IF NOT EXISTS "event_teams_inviteCode_key" ON "event_teams"("inviteCode");
CREATE UNIQUE INDEX IF NOT EXISTS "event_teams_eventId_name_key" ON "event_teams"("eventId", "name");
CREATE UNIQUE INDEX IF NOT EXISTS "event_scan_actions_eventId_code_key" ON "event_scan_actions"("eventId", "code");
CREATE UNIQUE INDEX IF NOT EXISTS "event_scans_participantId_actionId_key" ON "event_scans"("participantId", "actionId");
CREATE UNIQUE INDEX IF NOT EXISTS "event_goals_eventId_code_key" ON "event_goals"("eventId", "code");

-- AddForeignKey
ALTER TABLE "event_participants"
  ADD CONSTRAINT "event_participants_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "event_participants_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "event_teams"("id") ON UPDATE CASCADE DEFERRABLE INITIALLY DEFERRED;

-- AddForeignKey
ALTER TABLE "event_payments"
  ADD CONSTRAINT "event_payments_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "event_participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_teams"
  ADD CONSTRAINT "event_teams_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_scan_actions"
  ADD CONSTRAINT "event_scan_actions_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_scans"
  ADD CONSTRAINT "event_scans_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "event_scans_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "event_participants"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "event_scans_actionId_fkey" FOREIGN KEY ("actionId") REFERENCES "event_scan_actions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_goals"
  ADD CONSTRAINT "event_goals_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_goal_completions"
  ADD CONSTRAINT "event_goal_completions_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "event_goals"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "event_goal_completions_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "event_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "event_goal_completions_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "event_participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_bonuses"
  ADD CONSTRAINT "event_bonuses_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "event_bonuses_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "event_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "event_bonuses_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "event_participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
