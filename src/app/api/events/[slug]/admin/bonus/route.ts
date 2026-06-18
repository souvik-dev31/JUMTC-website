// POST /api/events/[slug]/admin/bonus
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
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { slug } = await params;

    const event = await (prisma as any).event.findUnique({ where: { slug }, select: { id: true } });
    if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });

    const { teamId, participantId, title, description, points } = await req.json();

    if (!title || !points) {
      return NextResponse.json({ error: "title and points are required." }, { status: 400 });
    }

    const bonus = await (prisma as any).eventBonus.create({
      data: {
        eventId: event.id,
        teamId: teamId || null,
        participantId: participantId || null,
        title,
        description: description || null,
        points: Number(points),
        awardedBy: user.id,
      },
    });

    return NextResponse.json({ bonus });
  } catch (err) {
    console.error("[Event Bonus]", err);
    return NextResponse.json({ error: "Failed to award bonus." }, { status: 500 });
  }
}
