// GET /api/events/[slug]/progress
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
      select: { id: true, teamId: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    const goals = await (prisma as any).eventGoal.findMany({
      where: { eventId: event.id, isActive: true },
      include: {
        completions: {
          where: {
            OR: [
              { participantId: participant.id },
              ...(participant.teamId ? [{ teamId: participant.teamId }] : []),
            ],
          },
          select: { points: true },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    const result = goals.map((goal: any) => ({
      id: goal.id,
      code: goal.code,
      title: goal.title,
      category: goal.category,
      maxPoints: goal.maxPoints,
      completed: goal.completions.length > 0,
      points: goal.completions[0]?.points || 0,
    }));

    return NextResponse.json({ goals: result });
  } catch (err: any) {
    console.error("[Event Progress]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
