// POST /api/events/[slug]/admin/scan
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });

    const { slug } = await params;
    const { qrToken, actionCode } = await req.json();

    if (!qrToken) {
      return NextResponse.json({ error: "QR token is required." }, { status: 400 });
    }
    if (!actionCode) {
      return NextResponse.json({ error: "Action code is required." }, { status: 400 });
    }

    // Find event
    const event = await (prisma as any).event.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    // Find scan action
    const scanAction = await (prisma as any).eventScanAction.findUnique({
      where: { eventId_code: { eventId: event.id, code: actionCode.toUpperCase() } },
    });

    if (!scanAction) {
      return NextResponse.json({ error: "Invalid scan action." }, { status: 400 });
    }

    // Find participant by qrToken
    const participant = await (prisma as any).eventParticipant.findFirst({
      where: { qrToken, eventId: event.id },
      include: {
        payment: { select: { status: true } },
        scans: { include: { action: true } },
        team: { select: { id: true, name: true } },
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Invalid QR code.", valid: false }, { status: 404 });
    }

    const scanHistory = participant.scans.map((s: any) => ({
      actionCode: s.action.code,
      actionLabel: s.action.label,
      scannedAt: s.scannedAt,
    }));

    // Check for duplicate scan
    const existingScan = participant.scans.find((s: any) => s.actionId === scanAction.id);
    if (existingScan) {
      return NextResponse.json({
        valid: false,
        isDuplicate: true,
        error: `DUPLICATE: "${scanAction.label}" was already scanned for this participant.`,
        actionCode,
        actionLabel: scanAction.label,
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

    // Create scan
    await (prisma as any).eventScan.create({
      data: {
        eventId: event.id,
        participantId: participant.id,
        actionId: scanAction.id,
        scannedBy: user.id,
      },
    });

    const updatedScanHistory = [
      { actionCode, actionLabel: scanAction.label, scannedAt: new Date().toISOString() },
      ...scanHistory,
    ];

    return NextResponse.json({
      valid: true,
      message: `${scanAction.label} — Verified!`,
      actionCode,
      actionLabel: scanAction.label,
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
    console.error("[Event Scan]", err);
    return NextResponse.json({ error: "Something went wrong: " + (err?.message || "Unknown error") }, { status: 500 });
  }
}
