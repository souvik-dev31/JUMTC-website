// POST /api/statera/admin/goals/approve — Approve a goal completion for a team
// Body: { goalId, teamId, note? }
// Points are auto-calculated based on scoring type and completion order

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function POST(req: NextRequest) {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const { goalId, teamId, note } = await req.json();

    if (!goalId || !teamId) {
      return NextResponse.json(
        { error: "goalId and teamId are required." },
        { status: 400 }
      );
    }

    // Get the goal
    const goal = await (prisma as any).stateraGoal.findUnique({
      where: { id: goalId },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found." }, { status: 404 });
    }

    // Check if already completed
    const existing = await (prisma as any).stateraGoalCompletion.findUnique({
      where: { goalId_teamId: { goalId, teamId } },
    });

    if (existing) {
      return NextResponse.json({ error: "This team has already completed this goal." }, { status: 409 });
    }

    // Get existing completions count to determine position
    const existingCompletions = await (prisma as any).stateraGoalCompletion.count({
      where: { goalId },
    });

    const position = existingCompletions + 1;

    // Calculate points based on scoring type
    let points: number;

    if (goal.scoringType === "FIXED") {
      points = goal.maxPoints;
    } else {
      // POSITIONAL scoring
      if (goal.positionalPoints) {
        const pointsArray = goal.positionalPoints.split(",").map((p: string) => parseInt(p.trim()));
        if (position <= pointsArray.length) {
          points = pointsArray[position - 1];
        } else {
          // Teams beyond the list get the last value
          points = pointsArray[pointsArray.length - 1];
        }
      } else {
        // Default positional: max for 1st, then degrade by ~25%
        const degradation = Math.max(1, Math.floor(goal.maxPoints * 0.15));
        points = Math.max(1, goal.maxPoints - (position - 1) * degradation);
      }
    }

    const completion = await (prisma as any).stateraGoalCompletion.create({
      data: {
        goalId,
        teamId,
        points,
        position,
        approvedBy: user.email || user.id,
        note: note || null,
      },
      include: {
        goal: { select: { code: true, title: true } },
        team: { select: { name: true } },
      },
    });

    return NextResponse.json({
      completion,
      message: `Awarded ${points} pts to ${completion.team.name} for ${completion.goal.code} (Position #${position})`,
    });
  } catch (error) {
    console.error("Goal approve error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

// DELETE — Revoke a goal completion
export async function DELETE(req: NextRequest) {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const completionId = searchParams.get("id");

    if (!completionId) {
      return NextResponse.json({ error: "Completion id is required." }, { status: 400 });
    }

    await (prisma as any).stateraGoalCompletion.delete({
      where: { id: completionId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Goal revoke error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
