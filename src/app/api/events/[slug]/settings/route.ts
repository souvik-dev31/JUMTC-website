// GET /api/events/[slug]/settings
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const event = await (prisma as any).event.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        eventType: true,
        minTeamSize: true,
        maxTeamSize: true,
        registrationOpen: true,
        paymentEnabled: true,
        paymentOpen: true,
        paymentMode: true,
        paymentAmount: true,
        qrImageUrl: true,
        foodEnabled: true,
        leaderboardEnabled: true,
        boardingPassEnabled: true,
        idCardEnabled: true,
        certificateEnabled: true,
        logo: true,
        date: true,
        endDate: true,
        location: true,
        scanActions: {
          select: { id: true, code: true, label: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...event,
      name: event.title,
    });
  } catch (error) {
    console.error("[Event Settings]", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}
