// POST /api/events/[slug]/team/leave
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function POST(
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
      select: { id: true, teamId: true, isTeamLeader: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    if (!participant.teamId) {
      return NextResponse.json({ error: "You are not in a team." }, { status: 400 });
    }

    const team = await (prisma as any).eventTeam.findUnique({
      where: { id: participant.teamId },
      include: { members: { select: { id: true } } },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    const otherMembers = team.members.filter((m: any) => m.id !== participant.id);

    // Update the leaving participant
    await (prisma as any).eventParticipant.update({
      where: { id: participant.id },
      data: { teamId: null, isTeamLeader: false },
    });

    if (otherMembers.length === 0) {
      // No other members, delete the team
      await (prisma as any).eventTeam.delete({ where: { id: team.id } });
    } else if (participant.isTeamLeader) {
      // Transfer leadership to first other member
      const newLeader = otherMembers[0];
      await (prisma as any).eventTeam.update({
        where: { id: team.id },
        data: { leaderId: newLeader.id },
      });
      await (prisma as any).eventParticipant.update({
        where: { id: newLeader.id },
        data: { isTeamLeader: true },
      });
    }

    return NextResponse.json({ message: "Left team successfully." });
  } catch (err: any) {
    console.error("[Event Team Leave]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
