// GET /api/statera/leaderboard — Public leaderboard data for logged-in participants
// Returns teams ranked by total points (goals + bonuses)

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

    // Fetch all teams with their goal completions and bonuses
    const teams = await (prisma as any).stateraTeam.findMany({
      include: {
        members: { select: { id: true, name: true } },
        goalCompletions: {
          include: {
            goal: { select: { id: true, code: true, title: true, category: true } },
          },
        },
        bonuses: true,
      },
      orderBy: { createdAt: "asc" },
    });

    // Fetch all active goals
    const goals = await (prisma as any).stateraGoal.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });

    // Calculate leaderboard
    const leaderboard = teams
      .map((team: any) => {
        const goalPoints = team.goalCompletions.reduce(
          (sum: number, c: any) => sum + c.points,
          0
        );
        const bonusPoints = team.bonuses.reduce(
          (sum: number, b: any) => sum + b.points,
          0
        );
        const totalPoints = goalPoints + bonusPoints;

        return {
          id: team.id,
          name: team.name,
          memberCount: team.members.length,
          goalPoints,
          bonusPoints,
          totalPoints,
          completedGoals: team.goalCompletions.length,
          totalGoals: goals.length,
        };
      })
      .sort((a: any, b: any) => b.totalPoints - a.totalPoints);

    // Assign ranks (handle ties)
    let rank = 1;
    for (let i = 0; i < leaderboard.length; i++) {
      if (i > 0 && leaderboard[i].totalPoints < leaderboard[i - 1].totalPoints) {
        rank = i + 1;
      }
      leaderboard[i].rank = rank;
    }

    return NextResponse.json({
      leaderboard,
      totalGoals: goals.length,
      maxPossiblePoints: goals.reduce((sum: number, g: any) => sum + g.maxPoints, 0),
    });
  } catch (error) {
    console.error("Leaderboard fetch error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
