// GET /api/events/[slug]/tickets
// Returns participant's QR code image + dynamic scan status for the event.
// Gated on payment completion when paymentEnabled=true.

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import QRCode from "qrcode";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const event = await (prisma as any).event.findUnique({
      where: { slug },
      select: {
        id: true,
        paymentEnabled: true,
        scanActions: {
          select: { id: true, code: true, label: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const participant = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
      include: {
        payment: { select: { status: true } },
        scans: { select: { actionId: true, scannedAt: true } },
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    if (event.paymentEnabled && participant.payment?.status !== "COMPLETED") {
      return NextResponse.json({ error: "Please complete payment first." }, { status: 400 });
    }

    const qrDataUrl = await QRCode.toDataURL(participant.qrToken, {
      width: 400,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });

    const scansMap = new Map(participant.scans.map((s: any) => [s.actionId, s]));
    const scanStatus = event.scanActions.map((action: any) => {
      const scan = scansMap.get(action.id) as any;
      return {
        actionId: action.id,
        code: action.code,
        label: action.label,
        scanned: !!scan,
        scannedAt: scan?.scannedAt ?? null,
      };
    });

    return NextResponse.json({
      qrToken: participant.qrToken,
      qrImage: qrDataUrl,
      scanStatus,
    });
  } catch (err: any) {
    console.error("[Event Tickets]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
