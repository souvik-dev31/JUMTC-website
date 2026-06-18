// POST /api/statera/team/join  — Join an existing team via invite code
// POST body: { inviteCode: string }

import { NextRequest, NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";

const MAX_TEAM_SIZE = 4;

export async function POST(req: NextRequest) {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const { inviteCode } = await req.json();
    if (!inviteCode) {
      return NextResponse.json({ error: "Invite code is required." }, { status: 400 });
    }

    const participant = await (prisma as any).stateraParticipant.findUnique({
      where: { id: session.participantId },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    if (participant.teamId) {
      return NextResponse.json({ error: "You are already in a team." }, { status: 400 });
    }

    // Check payment
    const payment = await (prisma as any).stateraPayment.findUnique({
      where: { participantId: session.participantId },
    });

    if (!payment || payment.status !== "COMPLETED") {
      return NextResponse.json({ error: "Please complete payment before joining a team." }, { status: 400 });
    }

    const team = await (prisma as any).stateraTeam.findUnique({
      where: { inviteCode: inviteCode.toUpperCase() },
      include: { members: { select: { id: true } } },
    });

    if (!team) {
      return NextResponse.json({ error: "Invalid invite code." }, { status: 404 });
    }

    if (team.members.length >= MAX_TEAM_SIZE) {
      return NextResponse.json({ error: `Team is full (max ${MAX_TEAM_SIZE} members).` }, { status: 400 });
    }

    await (prisma as any).stateraParticipant.update({
      where: { id: session.participantId },
      data: { teamId: team.id },
    });

    return NextResponse.json({
      message: `Successfully joined team "${team.name}"!`,
      team: { id: team.id, name: team.name },
    });
  } catch (err: any) {
    console.error("[Statera Team Join]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
