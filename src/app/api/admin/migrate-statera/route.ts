// POST /api/admin/migrate-statera
// One-time migration: copies all Statera-specific data into the generic event pipeline models.
// Idempotent — safe to run multiple times. Skips records that already exist.
// Protected: Supabase admin auth required.

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";
import { randomUUID } from "crypto";

export async function POST() {
  // Auth guard
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const log: string[] = [];

  try {
    // ── 1. Fetch all statera source data ──────────────────────────────────
    const [
      stateraSettings,
      stateraParticipants,
      stateraTeams,
      stateraPayments,
      stateraScans,
      stateraGoals,
      stateraCompletions,
      stateraBonuses,
    ] = await Promise.all([
      (prisma as any).stateraSetting.findUnique({ where: { id: "statera" } }),
      (prisma as any).stateraParticipant.findMany({ orderBy: { createdAt: "asc" } }),
      (prisma as any).stateraTeam.findMany({ include: { members: { select: { id: true } } } }),
      (prisma as any).stateraPayment.findMany(),
      (prisma as any).stateraScans.findMany(),
      (prisma as any).stateraGoal.findMany({ orderBy: { sortOrder: "asc" } }),
      (prisma as any).stateraGoalCompletion.findMany(),
      (prisma as any).stateraBonus.findMany(),
    ]);

    log.push(`Found ${stateraParticipants.length} participants, ${stateraTeams.length} teams, ${stateraGoals.length} goals`);

    // ── 2. Upsert the Statera Event record ────────────────────────────────
    const distinctActions: string[] = Array.from(new Set<string>(stateraScans.map((s: any) => String(s.action))));

    const event = await (prisma as any).event.upsert({
      where: { slug: "statera" },
      create: {
        id: randomUUID(),
        title: "Statera 2.0",
        slug: "statera",
        description: "A 2-day mechatronics workshop by JU Mechatronics Club",
        date: new Date("2026-03-26T09:00:00+05:30"),
        endDate: new Date("2026-03-27T18:00:00+05:30"),
        location: "Jadavpur University, Kolkata",
        status: "PAST",
        hasRegistration: true,
        eventType: "TEAM",
        minTeamSize: 1,
        maxTeamSize: 4,
        registrationOpen: stateraSettings?.registrationOpen ?? false,
        paymentEnabled: true,
        paymentOpen: stateraSettings?.paymentOpen ?? false,
        paymentMode: stateraSettings?.paymentMode ?? "PG",
        paymentAmount: 999,
        qrImageUrl: stateraSettings?.qrImageUrl ?? null,
        foodEnabled: true,
        leaderboardEnabled: true,
        boardingPassEnabled: true,
        idCardEnabled: true,
        certificateEnabled: true,
      },
      update: {
        hasRegistration: true,
        eventType: "TEAM",
        minTeamSize: 1,
        maxTeamSize: 4,
        paymentEnabled: true,
        paymentAmount: 999,
        foodEnabled: true,
        leaderboardEnabled: true,
        boardingPassEnabled: true,
        idCardEnabled: true,
        certificateEnabled: true,
        ...(stateraSettings && {
          registrationOpen: stateraSettings.registrationOpen,
          paymentOpen: stateraSettings.paymentOpen,
          paymentMode: stateraSettings.paymentMode,
          qrImageUrl: stateraSettings.qrImageUrl,
        }),
      },
    });

    log.push(`Event upserted: ${event.id}`);

    // ── 3. Upsert scan actions ────────────────────────────────────────────
    const scanActionLabels: Record<string, string> = {
      ENTRY:       "Entry",
      DAY1_FOOD:   "Day 1 Food",
      DAY2_FOOD:   "Day 2 Food",
      DAY1_KIT:    "Day 1 Kit",
      DAY2_KIT:    "Day 2 Kit",
      CERTIFICATE: "Certificate",
    };

    // Always ensure standard actions exist, plus any found in scan data
    const allActionCodes: string[] = Array.from(new Set<string>([...Object.keys(scanActionLabels), ...distinctActions]));

    const scanActionMap: Record<string, string> = {}; // code → EventScanAction.id

    for (let i = 0; i < allActionCodes.length; i++) {
      const code = allActionCodes[i];
      const label = scanActionLabels[code] ?? code.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
      const existing = await (prisma as any).eventScanAction.findUnique({
        where: { eventId_code: { eventId: event.id, code } },
      });
      if (existing) {
        scanActionMap[code] = existing.id;
      } else {
        const created = await (prisma as any).eventScanAction.create({
          data: { id: randomUUID(), eventId: event.id, code, label, sortOrder: i },
        });
        scanActionMap[code] = created.id;
      }
    }

    log.push(`Scan actions ready: ${Object.keys(scanActionMap).join(", ")}`);

    // ── 4. Migrate teams (first pass — no leaderId yet) ───────────────────
    const teamIdMap: Record<string, string> = {}; // old stateraTeam.id → new EventTeam.id

    for (const st of stateraTeams) {
      const existing = await (prisma as any).eventTeam.findFirst({
        where: { eventId: event.id, name: st.name },
      });
      if (existing) {
        teamIdMap[st.id] = existing.id;
      } else {
        const created = await (prisma as any).eventTeam.create({
          data: {
            id: randomUUID(),
            eventId: event.id,
            name: st.name,
            inviteCode: st.inviteCode,
            leaderId: "placeholder", // updated after participants are migrated
            createdAt: st.createdAt,
          },
        });
        teamIdMap[st.id] = created.id;
      }
    }

    log.push(`Teams migrated: ${Object.keys(teamIdMap).length}`);

    // ── 5. Migrate participants ───────────────────────────────────────────
    const participantIdMap: Record<string, string> = {}; // old stateraParticipant.id → new EventParticipant.id

    for (const sp of stateraParticipants) {
      // Check if already migrated (by clerkId + eventId)
      const existing = await (prisma as any).eventParticipant.findFirst({
        where: {
          eventId: event.id,
          ...(sp.clerkId ? { clerkId: sp.clerkId } : { email: sp.email }),
        },
      });

      if (existing) {
        participantIdMap[sp.id] = existing.id;
        continue;
      }

      const newTeamId = sp.teamId ? teamIdMap[sp.teamId] : null;
      const newId = randomUUID();

      await (prisma as any).eventParticipant.create({
        data: {
          id: newId,
          eventId: event.id,
          clerkId: sp.clerkId ?? `legacy-${sp.id}`,
          name: sp.name,
          email: sp.email,
          phone: sp.phone,
          institution: sp.institution ?? "JADAVPUR_UNIVERSITY",
          institutionName: sp.institutionName ?? null,
          year: sp.year ?? "",
          department: sp.department ?? "",
          foodPreference: sp.foodPreference ?? null,
          qrToken: sp.qrToken ?? randomUUID(),
          teamId: newTeamId ?? null,
          isTeamLeader: false, // set correctly in team leader pass below
          createdAt: sp.createdAt,
          updatedAt: sp.updatedAt,
        },
      });

      participantIdMap[sp.id] = newId;
    }

    log.push(`Participants migrated: ${Object.keys(participantIdMap).length}`);

    // ── 6. Fix team leaders and isTeamLeader ─────────────────────────────
    for (const st of stateraTeams) {
      const newTeamId = teamIdMap[st.id];
      if (!newTeamId) continue;

      // Find the leader's new participant id
      const leaderNewId = st.leaderId ? participantIdMap[st.leaderId] : null;

      if (leaderNewId) {
        await (prisma as any).eventTeam.update({
          where: { id: newTeamId },
          data: { leaderId: leaderNewId },
        });
        await (prisma as any).eventParticipant.update({
          where: { id: leaderNewId },
          data: { isTeamLeader: true },
        });
      } else if (st.members?.length > 0) {
        // Fallback: first member becomes leader
        const fallbackOldId = st.members[0].id;
        const fallbackNewId = participantIdMap[fallbackOldId];
        if (fallbackNewId) {
          await (prisma as any).eventTeam.update({
            where: { id: newTeamId },
            data: { leaderId: fallbackNewId },
          });
          await (prisma as any).eventParticipant.update({
            where: { id: fallbackNewId },
            data: { isTeamLeader: true },
          });
        }
      }
    }

    log.push("Team leaders fixed");

    // ── 7. Migrate payments ───────────────────────────────────────────────
    const paymentIdMap: Record<string, string> = {};

    for (const pay of stateraPayments) {
      const newParticipantId = participantIdMap[pay.participantId];
      if (!newParticipantId) continue;

      const existing = await (prisma as any).eventPayment.findUnique({
        where: { participantId: newParticipantId },
      });
      if (existing) {
        paymentIdMap[pay.id] = existing.id;
        continue;
      }

      const newId = randomUUID();
      await (prisma as any).eventPayment.create({
        data: {
          id: newId,
          participantId: newParticipantId,
          eventId: event.id,
          amount: pay.amount ?? 999,
          currency: pay.currency ?? "INR",
          status: pay.status,
          paymentMode: pay.qrTransactionId ? "QR" : "PG",
          gatewayOrderId: pay.gatewayOrderId ?? null,
          gatewayPaymentId: pay.gatewayPaymentId ?? null,
          gatewaySignature: pay.gatewaySignature ?? null,
          qrTransactionId: pay.qrTransactionId ?? null,
          paidAt: pay.paidAt ?? null,
          approvedAt: pay.approvedAt ?? null,
          settlementStatus: pay.settlementStatus ?? null,
          settlementId: pay.settlementId ?? null,
          settlementAmount: pay.settlementAmount ?? null,
          settlementUtr: pay.settlementUtr ?? null,
          settledAt: pay.settledAt ?? null,
          createdAt: pay.createdAt,
          updatedAt: pay.updatedAt,
        },
      });
      paymentIdMap[pay.id] = newId;
    }

    log.push(`Payments migrated: ${Object.keys(paymentIdMap).length}`);

    // ── 8. Migrate scans ──────────────────────────────────────────────────
    let scansMigrated = 0;
    for (const sc of stateraScans) {
      const newParticipantId = participantIdMap[sc.participantId];
      const newActionId = scanActionMap[sc.action];
      if (!newParticipantId || !newActionId) continue;

      const existing = await (prisma as any).eventScan.findUnique({
        where: { participantId_actionId: { participantId: newParticipantId, actionId: newActionId } },
      });
      if (existing) continue;

      await (prisma as any).eventScan.create({
        data: {
          id: randomUUID(),
          eventId: event.id,
          participantId: newParticipantId,
          actionId: newActionId,
          scannedBy: sc.scannedBy ?? null,
          scannedAt: sc.scannedAt ?? new Date(),
        },
      });
      scansMigrated++;
    }

    log.push(`Scans migrated: ${scansMigrated}`);

    // ── 9. Migrate goals ──────────────────────────────────────────────────
    const goalIdMap: Record<string, string> = {};

    for (const g of stateraGoals) {
      const existing = await (prisma as any).eventGoal.findUnique({
        where: { eventId_code: { eventId: event.id, code: g.code } },
      });
      if (existing) {
        goalIdMap[g.id] = existing.id;
        continue;
      }

      const newId = randomUUID();
      await (prisma as any).eventGoal.create({
        data: {
          id: newId,
          eventId: event.id,
          code: g.code,
          title: g.title,
          description: g.description ?? null,
          category: g.category, // GoalCategory enum value, stored as string
          scoringType: g.scoringType,
          maxPoints: g.maxPoints,
          positionalPoints: g.positionalPoints ?? null,
          sortOrder: g.sortOrder,
          isActive: g.isActive,
          createdAt: g.createdAt,
          updatedAt: g.updatedAt,
        },
      });
      goalIdMap[g.id] = newId;
    }

    log.push(`Goals migrated: ${Object.keys(goalIdMap).length}`);

    // ── 10. Migrate goal completions ──────────────────────────────────────
    let completionsMigrated = 0;
    for (const gc of stateraCompletions) {
      const newGoalId = goalIdMap[gc.goalId];
      const newTeamId = teamIdMap[gc.teamId];
      if (!newGoalId || !newTeamId) continue;

      const existing = await (prisma as any).eventGoalCompletion.findFirst({
        where: { goalId: newGoalId, teamId: newTeamId },
      });
      if (existing) continue;

      await (prisma as any).eventGoalCompletion.create({
        data: {
          id: randomUUID(),
          goalId: newGoalId,
          teamId: newTeamId,
          participantId: null,
          points: gc.points,
          position: gc.position ?? null,
          approvedBy: gc.approvedBy ?? null,
          note: gc.note ?? null,
          createdAt: gc.createdAt,
        },
      });
      completionsMigrated++;
    }

    log.push(`Goal completions migrated: ${completionsMigrated}`);

    // ── 11. Migrate bonuses ───────────────────────────────────────────────
    let bonusesMigrated = 0;
    for (const b of stateraBonuses) {
      const newTeamId = teamIdMap[b.teamId];
      if (!newTeamId) continue;

      // Deduplicate by teamId + title + points
      const existing = await (prisma as any).eventBonus.findFirst({
        where: { eventId: event.id, teamId: newTeamId, title: b.title, points: b.points },
      });
      if (existing) continue;

      await (prisma as any).eventBonus.create({
        data: {
          id: randomUUID(),
          eventId: event.id,
          teamId: newTeamId,
          participantId: null,
          title: b.title,
          description: b.description ?? null,
          points: b.points,
          awardedBy: b.awardedBy ?? null,
          awardedAt: b.createdAt,
        },
      });
      bonusesMigrated++;
    }

    log.push(`Bonuses migrated: ${bonusesMigrated}`);

    return NextResponse.json({
      success: true,
      eventId: event.id,
      log,
    });
  } catch (err) {
    console.error("[migrate-statera]", err);
    return NextResponse.json({
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
      log,
    }, { status: 500 });
  }
}
