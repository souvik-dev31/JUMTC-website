// GET /api/statera/tickets  — Get participant's single QR code and scan status
// Returns one QR code with status of all action types

import { NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";
import QRCode from "qrcode";

const ACTION_LABELS: Record<string, string> = {
  ENTRY: "Event Entry",
  DAY1_FOOD: "Day 1 — Food Collection",
  DAY2_FOOD: "Day 2 — Food Collection",
  DAY1_KIT: "Day 1 — Kit Collection",
  DAY2_KIT: "Day 2 — Kit Collection",
  CERTIFICATE: "Certificate Collection",
};

const ALL_ACTIONS = Object.keys(ACTION_LABELS);

export async function GET() {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    // Get participant with payment and scans
    const participant = await (prisma as any).stateraParticipant.findUnique({
      where: { id: session.participantId },
      include: {
        payment: true,
        scans: true,
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    if (!participant.payment || participant.payment.status !== "COMPLETED") {
      return NextResponse.json({ error: "Please complete payment first." }, { status: 400 });
    }

    // Generate QR code from participant's qrToken
    const qrDataUrl = await QRCode.toDataURL(participant.qrToken, {
      width: 400,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });

    // Build scan status for each action
    const scansMap = new Map(participant.scans.map((s: any) => [s.action, s]));
    const scanStatus = ALL_ACTIONS.map((action) => {
      const scan = scansMap.get(action) as any;
      return {
        action,
        label: ACTION_LABELS[action],
        scanned: !!scan,
        scannedAt: scan?.scannedAt || null,
      };
    });

    return NextResponse.json({
      ticket: {
        qrToken: participant.qrToken,
        qrImage: qrDataUrl,
        participant: {
          name: participant.name,
          email: participant.email,
          institution: participant.institution,
        },
        scanStatus,
      },
    });
  } catch (err: any) {
    console.error("[Statera Tickets]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
