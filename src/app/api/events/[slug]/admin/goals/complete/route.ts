// POST /api/events/[slug]/admin/goals/complete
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

    const data = await req.json();
    const { goalId, teamId, participantId, points, position, note } = data;

    if (!goalId || !points) {
      return NextResponse.json({ error: "goalId and points are required." }, { status: 400 });
    }

    const completion = await (prisma as any).eventGoalCompletion.create({
      data: {
        goalId,
        teamId: teamId || null,
        participantId: participantId || null,
        points: Number(points),
        position: position || null,
        approvedBy: user.id,
        note: note || null,
      },
    });

    return NextResponse.json({ completion });
  } catch (err) {
    console.error("[Event Goal Complete]", err);
    return NextResponse.json({ error: "Failed to award completion." }, { status: 500 });
  }
}
