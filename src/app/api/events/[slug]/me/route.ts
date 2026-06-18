// GET /api/events/[slug]/me
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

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
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const participant = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
      include: {
        payment: {
          select: { id: true, status: true, amount: true, paymentMode: true, qrTransactionId: true },
        },
        scans: {
          include: { action: { select: { id: true, code: true, label: true } } },
          orderBy: { scannedAt: "desc" },
        },
        team: {
          include: {
            members: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    return NextResponse.json({ participant });
  } catch (err: any) {
    console.error("[Event Me]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
