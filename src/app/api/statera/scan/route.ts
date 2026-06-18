// POST /api/statera/scan  — Admin scans a QR code
// Protected: requires Supabase Auth (club member/admin only)
// POST body: { qrToken: string, action: string }

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

const ACTION_LABELS: Record<string, string> = {
  ENTRY: "Event Entry",
  DAY1_FOOD: "Day 1 — Food",
  DAY2_FOOD: "Day 2 — Food",
  DAY1_KIT: "Day 1 — Kit",
  DAY2_KIT: "Day 2 — Kit",
  CERTIFICATE: "Certificate",
};

const VALID_ACTIONS = Object.keys(ACTION_LABELS);

export async function POST(req: NextRequest) {
  try {
    // Verify admin/member auth via Supabase
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const { qrToken, action } = await req.json();

    if (!qrToken) {
      return NextResponse.json({ error: "QR token is required." }, { status: 400 });
    }

    if (!action || !VALID_ACTIONS.includes(action)) {
      return NextResponse.json(
        { error: "Please select what you are scanning for (Entry, Food, Kit, etc.)." },
        { status: 400 }
      );
    }

    // Find participant by their qrToken
    const participant = await (prisma as any).stateraParticipant.findFirst({
      where: { qrToken },
      include: {
        team: { select: { id: true, name: true } },
        payment: { select: { status: true } },
        scans: {
          orderBy: { scannedAt: "desc" },
        },
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Invalid QR code.", valid: false }, { status: 404 });
    }

    // Build scan history for the response
    const scanHistory = participant.scans.map((s: any) => ({
      action: s.action,
      actionLabel: ACTION_LABELS[s.action] || s.action,
      scannedAt: s.scannedAt,
    }));

    // Check if payment is completed
    if (!participant.payment || participant.payment.status !== "COMPLETED") {
      return NextResponse.json({
        valid: false,
        error: "Payment not completed for this participant.",
        participant: {
          name: participant.name,
          email: participant.email,
        },
        scanHistory,
      }, { status: 400 });
    }

    // Check if this action was already scanned (duplicate detection)
    const existingScan = participant.scans.find((s: any) => s.action === action);
    if (existingScan) {
      return NextResponse.json({
        valid: false,
        error: `⚠️ DUPLICATE: "${ACTION_LABELS[action]}" was already scanned for this participant.`,
        isDuplicate: true,
        action,
        actionLabel: ACTION_LABELS[action],
        participant: {
          name: participant.name,
          email: participant.email,
          phone: participant.phone,
          institution: participant.institution,
          department: participant.department,
          year: participant.year,
          team: participant.team,
        },
        scannedAt: existingScan.scannedAt,
        scanHistory,
      }, { status: 400 });
    }

    // Create the scan record
    await (prisma as any).stateraScans.create({
      data: {
        participantId: participant.id,
        action,
        scannedBy: user.id,
        scannedAt: new Date(),
      },
    });

    // Return success with updated scan history
    const updatedScanHistory = [
      { action, actionLabel: ACTION_LABELS[action], scannedAt: new Date().toISOString() },
      ...scanHistory,
    ];

    return NextResponse.json({
      valid: true,
      message: `✅ ${ACTION_LABELS[action]} — Verified!`,
      action,
      actionLabel: ACTION_LABELS[action],
      participant: {
        name: participant.name,
        email: participant.email,
        phone: participant.phone,
        institution: participant.institution,
        department: participant.department,
        year: participant.year,
        team: participant.team,
      },
      scanHistory: updatedScanHistory,
    });
  } catch (err: any) {
    console.error("[Statera Scan] Error:", err?.message || err);
    console.error("[Statera Scan] Stack:", err?.stack);
    return NextResponse.json({ error: "Something went wrong: " + (err?.message || "Unknown error") }, { status: 500 });
  }
}
