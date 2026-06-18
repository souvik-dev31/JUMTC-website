// GET /api/events/[slug]/admin/participants
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const { slug } = await params;

    const event = await (prisma as any).event.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const participants = await (prisma as any).eventParticipant.findMany({
      where: { eventId: event.id },
      include: {
        payment: true,
        scans: { include: { action: true } },
        team: { select: { id: true, name: true, inviteCode: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ participants });
  } catch (err: any) {
    console.error("[Event Admin Participants]", err);
    return NextResponse.json({ error: "Failed to fetch participants." }, { status: 500 });
  }
}
