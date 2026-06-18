-- CreateEnum
CREATE TYPE "Institution" AS ENUM ('JADAVPUR_UNIVERSITY', 'OTHER');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "QrActionType" AS ENUM ('ENTRY', 'DAY1_FOOD', 'DAY2_FOOD', 'DAY1_KIT', 'DAY2_KIT', 'CERTIFICATE');

-- CreateTable
CREATE TABLE "statera_participants" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "institution" "Institution" NOT NULL,
    "institutionName" TEXT,
    "year" INTEGER NOT NULL,
    "department" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "otpCode" TEXT,
    "otpExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "teamId" TEXT,
    "isTeamLeader" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "statera_participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "statera_teams" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "inviteCode" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "statera_teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "statera_payments" (
    "id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "gatewayOrderId" TEXT,
    "gatewayPaymentId" TEXT,
    "gatewaySignature" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "participantId" TEXT NOT NULL,

    CONSTRAINT "statera_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "statera_tickets" (
    "id" TEXT NOT NULL,
    "action" "QrActionType" NOT NULL,
    "qrToken" TEXT NOT NULL,
    "scanned" BOOLEAN NOT NULL DEFAULT false,
    "scannedAt" TIMESTAMP(3),
    "scannedBy" TEXT,
    "participantId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "statera_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "statera_participants_email_key" ON "statera_participants"("email");

-- CreateIndex
CREATE UNIQUE INDEX "statera_teams_name_key" ON "statera_teams"("name");

-- CreateIndex
CREATE UNIQUE INDEX "statera_teams_inviteCode_key" ON "statera_teams"("inviteCode");

-- CreateIndex
CREATE UNIQUE INDEX "statera_payments_participantId_key" ON "statera_payments"("participantId");

-- CreateIndex
CREATE UNIQUE INDEX "statera_tickets_qrToken_key" ON "statera_tickets"("qrToken");

-- CreateIndex
CREATE UNIQUE INDEX "statera_tickets_participantId_action_key" ON "statera_tickets"("participantId", "action");

-- AddForeignKey
ALTER TABLE "statera_participants" ADD CONSTRAINT "statera_participants_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "statera_teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statera_payments" ADD CONSTRAINT "statera_payments_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "statera_participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statera_tickets" ADD CONSTRAINT "statera_tickets_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "statera_participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
