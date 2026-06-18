// POST /api/statera/team/leave  — Leave your current team

import { NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const participant = await (prisma as any).stateraParticipant.findUnique({
      where: { id: session.participantId },
      include: {
        team: { include: { members: { select: { id: true } } } },
      },
    });

    if (!participant || !participant.teamId) {
      return NextResponse.json({ error: "You are not in a team." }, { status: 400 });
    }

    const teamId = participant.teamId;
    const isLeader = participant.team?.leaderId === participant.id;
    const memberCount = participant.team?.members?.length || 0;

    // Remove from team
    await (prisma as any).stateraParticipant.update({
      where: { id: session.participantId },
      data: { teamId: null },
    });

    // If leader left and team still has members, promote the first remaining member
    if (isLeader && memberCount > 1) {
      const remaining = participant.team.members.filter((m: any) => m.id !== session.participantId);
      if (remaining.length > 0) {
        await (prisma as any).stateraTeam.update({
          where: { id: teamId },
          data: { leaderId: remaining[0].id },
        });
      }
    }

    // If team is now empty, delete it
    if (memberCount <= 1) {
      await (prisma as any).stateraTeam.delete({ where: { id: teamId } });
    }

    return NextResponse.json({ message: "You have left the team." });
  } catch (err: any) {
    console.error("[Statera Team Leave]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
