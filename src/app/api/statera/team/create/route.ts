// POST /api/statera/team/create  — Create a new team
// POST body: { teamName: string }

import { NextRequest, NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const { teamName } = await req.json();
    if (!teamName || teamName.trim().length < 2) {
      return NextResponse.json({ error: "Team name must be at least 2 characters." }, { status: 400 });
    }

    // Check if participant already in a team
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
      return NextResponse.json({ error: "Please complete payment before creating a team." }, { status: 400 });
    }

    // Generate unique invite code
    const inviteCode = crypto.randomBytes(4).toString("hex").toUpperCase(); // 8 chars

    // Check team name uniqueness
    const existingTeam = await (prisma as any).stateraTeam.findUnique({
      where: { name: teamName.trim() },
    });
    if (existingTeam) {
      return NextResponse.json({ error: "A team with this name already exists." }, { status: 409 });
    }

    // Create team with this participant as leader
    const team = await (prisma as any).stateraTeam.create({
      data: {
        name: teamName.trim(),
        inviteCode,
        leaderId: session.participantId,
      },
    });

    // Assign participant to the team
    await (prisma as any).stateraParticipant.update({
      where: { id: session.participantId },
      data: { teamId: team.id },
    });

    return NextResponse.json({
      message: "Team created successfully!",
      team: { id: team.id, name: team.name, inviteCode: team.inviteCode },
    });
  } catch (err: any) {
    console.error("[Statera Team Create]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
