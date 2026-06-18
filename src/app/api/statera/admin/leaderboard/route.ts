// GET /api/statera/admin/leaderboard — Admin view of leaderboard with full details
// Protected: admin only

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const teams = await (prisma as any).stateraTeam.findMany({
      include: {
        members: { select: { id: true, name: true, email: true } },
        goalCompletions: {
          include: {
            goal: true,
          },
          orderBy: { createdAt: "asc" },
        },
        bonuses: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const goals = await (prisma as any).stateraGoal.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        completions: {
          include: {
            team: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    const leaderboard = teams
      .map((team: any) => {
        const goalPoints = team.goalCompletions.reduce(
          (sum: number, c: any) => sum + c.points, 0
        );
        const bonusPoints = team.bonuses.reduce(
          (sum: number, b: any) => sum + b.points, 0
        );

        return {
          id: team.id,
          name: team.name,
          members: team.members,
          goalPoints,
          bonusPoints,
          totalPoints: goalPoints + bonusPoints,
          completedGoals: team.goalCompletions.map((c: any) => ({
            id: c.id,
            goalCode: c.goal.code,
            goalTitle: c.goal.title,
            points: c.points,
            position: c.position,
            note: c.note,
            createdAt: c.createdAt,
          })),
          bonuses: team.bonuses.map((b: any) => ({
            id: b.id,
            title: b.title,
            description: b.description,
            points: b.points,
            awardedBy: b.awardedBy,
            createdAt: b.createdAt,
          })),
        };
      })
      .sort((a: any, b: any) => b.totalPoints - a.totalPoints);

    // Assign ranks
    let rank = 1;
    for (let i = 0; i < leaderboard.length; i++) {
      if (i > 0 && leaderboard[i].totalPoints < leaderboard[i - 1].totalPoints) {
        rank = i + 1;
      }
      leaderboard[i].rank = rank;
    }

    return NextResponse.json({
      leaderboard,
      goals,
      stats: {
        totalTeams: teams.length,
        totalGoals: goals.length,
        maxPossiblePoints: goals.reduce((sum: number, g: any) => sum + g.maxPoints, 0),
      },
    });
  } catch (error) {
    console.error("Admin leaderboard fetch error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
