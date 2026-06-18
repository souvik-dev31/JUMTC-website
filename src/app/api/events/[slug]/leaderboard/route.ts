// GET /api/events/[slug]/leaderboard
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

    const event = await (prisma as any).event.findUnique({
      where: { slug },
      select: { id: true, eventType: true, leaderboardEnabled: true },
    });

    if (!event || !event.leaderboardEnabled) {
      return NextResponse.json({ error: "Leaderboard not available." }, { status: 404 });
    }

    // Get current user's participant if signed in
    let currentParticipant: any = null;
    if (userId) {
      currentParticipant = await (prisma as any).eventParticipant.findUnique({
        where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
        select: { id: true, teamId: true },
      });
    }

    if (event.eventType === "TEAM") {
      const teams = await (prisma as any).eventTeam.findMany({
        where: { eventId: event.id },
        include: {
          members: { select: { id: true, name: true, institution: true } },
          goalCompletions: { select: { points: true } },
          bonuses: { select: { points: true } },
        },
      });

      const ranked = teams.map((team: any) => {
        const points =
          team.goalCompletions.reduce((a: number, c: any) => a + c.points, 0) +
          team.bonuses.reduce((a: number, b: any) => a + b.points, 0);
        return {
          id: team.id,
          name: team.name,
          memberCount: team.members.length,
          points,
          completedGoals: team.goalCompletions.length,
          isCurrentUser: currentParticipant?.teamId === team.id,
        };
      }).sort((a: any, b: any) => b.points - a.points)
        .map((entry: any, i: number) => ({ ...entry, rank: i + 1 }));

      return NextResponse.json({ entries: ranked });
    } else {
      const participants = await (prisma as any).eventParticipant.findMany({
        where: { eventId: event.id },
        include: {
          goalCompletions: { select: { points: true } },
          bonuses: { select: { points: true } },
        },
      });

      const ranked = participants.map((p: any) => {
        const points =
          p.goalCompletions.reduce((a: number, c: any) => a + c.points, 0) +
          p.bonuses.reduce((a: number, b: any) => a + b.points, 0);
        return {
          id: p.id,
          name: p.name,
          institution: p.institution === "JADAVPUR_UNIVERSITY" ? "Jadavpur University" : (p.institutionName || p.institution),
          points,
          completedGoals: p.goalCompletions.length,
          isCurrentUser: currentParticipant?.id === p.id,
        };
      }).sort((a: any, b: any) => b.points - a.points)
        .map((entry: any, i: number) => ({ ...entry, rank: i + 1 }));

      return NextResponse.json({ entries: ranked });
    }
  } catch (err: any) {
    console.error("[Event Leaderboard]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
