// GET /api/statera/admin/participants — Fetch all Statera participants with payment, team, scan data
// Protected: requires Supabase Auth (admin only)

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function GET(req: NextRequest) {
  try {
    // Verify admin auth via Supabase
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    // Fetch all participants with related data
    const participants = await (prisma as any).stateraParticipant.findMany({
      include: {
        payment: true,
        team: {
          include: {
            members: {
              select: { id: true, name: true, email: true },
            },
          },
        },
        scans: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Fetch all teams
    const teams = await (prisma as any).stateraTeam.findMany({
      include: {
        members: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute stats
    const totalParticipants = participants.length;
    const paidCount = participants.filter(
      (p: any) => p.payment?.status === "COMPLETED"
    ).length;
    const pendingPayments = participants.filter(
      (p: any) => p.payment?.status === "PENDING"
    ).length;
    const failedPayments = participants.filter(
      (p: any) => p.payment?.status === "FAILED"
    ).length;
    const noPayment = participants.filter((p: any) => !p.payment).length;
    const totalTeams = teams.length;
    const withTeam = participants.filter((p: any) => p.teamId).length;
    const withoutTeam = participants.filter((p: any) => !p.teamId).length;

    // Scan stats (6 possible scans per paid participant)
    const allScans = participants.flatMap((p: any) => p.scans || []);
    const scannedTickets = allScans.length;
    const totalTickets = paidCount * 6; // 6 actions per participant

    // Food preference stats
    const vegCount = participants.filter((p: any) => p.foodPreference === "VEG").length;
    const nonVegCount = participants.filter((p: any) => p.foodPreference === "NON_VEG").length;
    const noPrefCount = participants.filter((p: any) => !p.foodPreference).length;

    return NextResponse.json({
      participants: participants.map((p: any) => ({
        id: p.id,
        name: p.name,
        email: p.email,
        phone: p.phone,
        institution: p.institution,
        institutionName: p.institutionName,
        year: p.year,
        department: p.department,
        foodPreference: p.foodPreference || null,
        qrToken: p.qrToken,
        createdAt: p.createdAt,
        payment: p.payment
          ? {
              status: p.payment.status,
              amount: p.payment.amount,
              gatewayOrderId: p.payment.gatewayOrderId,
              gatewayPaymentId: p.payment.gatewayPaymentId,
              createdAt: p.payment.createdAt,
              // QR payment fields
              qrTransactionId: p.payment.qrTransactionId,
              approvedAt: p.payment.approvedAt,
              // Settlement info
              settlementStatus: p.payment.settlementStatus,
              settlementId: p.payment.settlementId,
              settlementAmount: p.payment.settlementAmount,
              settlementUtr: p.payment.settlementUtr,
              settledAt: p.payment.settledAt,
            }
          : null,
        team: p.team
          ? {
              id: p.team.id,
              name: p.team.name,
              inviteCode: p.team.inviteCode,
              leaderId: p.team.leaderId,
              memberCount: p.team.members.length,
            }
          : null,
        isLeader: p.team?.leaderId === p.id,
        ticketsSummary: {
          total: 6, // 6 scan actions available per participant
          scanned: p.scans?.length || 0,
        },
        // Individual scan status for each action
        scans: {
          ENTRY: p.scans?.find((s: any) => s.action === "ENTRY")?.scannedAt || null,
          DAY1_FOOD: p.scans?.find((s: any) => s.action === "DAY1_FOOD")?.scannedAt || null,
          DAY2_FOOD: p.scans?.find((s: any) => s.action === "DAY2_FOOD")?.scannedAt || null,
          DAY1_KIT: p.scans?.find((s: any) => s.action === "DAY1_KIT")?.scannedAt || null,
          DAY2_KIT: p.scans?.find((s: any) => s.action === "DAY2_KIT")?.scannedAt || null,
          CERTIFICATE: p.scans?.find((s: any) => s.action === "CERTIFICATE")?.scannedAt || null,
        },
      })),
      teams: teams.map((t: any) => ({
        id: t.id,
        name: t.name,
        inviteCode: t.inviteCode,
        leaderId: t.leaderId,
        createdAt: t.createdAt,
        members: t.members,
      })),
      stats: {
        totalParticipants,
        paidCount,
        pendingPayments,
        failedPayments,
        noPayment,
        totalTeams,
        withTeam,
        withoutTeam,
        totalTickets,
        scannedTickets,
        vegCount,
        nonVegCount,
        noPrefCount,
      },
    });
  } catch (error: any) {
    console.error("Admin participants error:", error);
    return NextResponse.json(
      { error: "Failed to fetch participants." },
      { status: 500 }
    );
  }
}
