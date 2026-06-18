// GET /api/statera/team-progress — Get current team's goal progress
// Returns all goals and which ones the team has completed

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStateraParticipantSession } from "@/lib/statera-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    // Get participant's team
    const participant = await (prisma as any).stateraParticipant.findUnique({
      where: { id: session.participantId },
      select: {
        teamId: true,
        team: {
          select: {
            id: true,
            name: true,
            members: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!participant?.teamId) {
      return NextResponse.json({ error: "You must be in a team to view progress." }, { status: 400 });
    }

    // Get all active goals
    const goals = await (prisma as any).stateraGoal.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });

    // Get team's completions
    const completions = await (prisma as any).stateraGoalCompletion.findMany({
      where: { teamId: participant.teamId },
      include: {
        goal: { select: { id: true, code: true } },
      },
    });

    // Get team's bonuses
    const bonuses = await (prisma as any).stateraBonus.findMany({
      where: { teamId: participant.teamId },
      orderBy: { createdAt: "desc" },
    });

    const completionMap = new Map<string, any>(
      completions.map((c: any) => [c.goalId, c])
    );

    const goalProgress = goals.map((goal: any) => {
      const completion = completionMap.get(goal.id) as any;
      return {
        id: goal.id,
        code: goal.code,
        title: goal.title,
        description: goal.description,
        category: goal.category,
        maxPoints: goal.maxPoints,
        scoringType: goal.scoringType,
        completed: !!completion,
        pointsAwarded: completion?.points || 0,
        position: completion?.position || null,
        completedAt: completion?.createdAt || null,
        note: completion?.note || null,
      };
    });

    const totalGoalPoints = completions.reduce((sum: number, c: any) => sum + c.points, 0);
    const totalBonusPoints = bonuses.reduce((sum: number, b: any) => sum + b.points, 0);

    return NextResponse.json({
      team: {
        id: participant.team.id,
        name: participant.team.name,
        memberCount: participant.team.members.length,
      },
      goals: goalProgress,
      bonuses: bonuses.map((b: any) => ({
        id: b.id,
        title: b.title,
        description: b.description,
        points: b.points,
        createdAt: b.createdAt,
      })),
      stats: {
        totalGoals: goals.length,
        completedGoals: completions.length,
        totalGoalPoints,
        totalBonusPoints,
        totalPoints: totalGoalPoints + totalBonusPoints,
      },
    });
  } catch (error) {
    console.error("Team progress fetch error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
