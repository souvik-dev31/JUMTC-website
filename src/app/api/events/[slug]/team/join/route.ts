// POST /api/events/[slug]/team/join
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
      select: { id: true, eventType: true, minTeamSize: true, maxTeamSize: true },
    });

    if (!event || event.eventType !== "TEAM") {
      return NextResponse.json({ error: "Event not found or not a team event." }, { status: 404 });
    }

    const participant = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
      select: { id: true, teamId: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    if (participant.teamId) {
      return NextResponse.json({ error: "You are already in a team." }, { status: 400 });
    }

    const { inviteCode } = await req.json();

    if (!inviteCode) {
      return NextResponse.json({ error: "Invite code is required." }, { status: 400 });
    }

    const team = await (prisma as any).eventTeam.findFirst({
      where: { inviteCode: inviteCode.toUpperCase(), eventId: event.id },
      include: { members: { select: { id: true } } },
    });

    if (!team) {
      return NextResponse.json({ error: "Invalid invite code." }, { status: 404 });
    }

    if (team.members.length >= event.maxTeamSize) {
      return NextResponse.json({ error: `Team is full. Maximum ${event.maxTeamSize} members allowed.` }, { status: 400 });
    }

    await (prisma as any).eventParticipant.update({
      where: { id: participant.id },
      data: { teamId: team.id, isTeamLeader: false },
    });

    return NextResponse.json({ message: "Joined team!", team: { id: team.id, name: team.name } });
  } catch (err: any) {
    console.error("[Event Team Join]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
