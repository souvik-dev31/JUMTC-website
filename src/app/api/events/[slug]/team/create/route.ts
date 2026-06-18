// POST /api/events/[slug]/team/create
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

function generateInviteCode(length = 6): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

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
      select: { id: true, eventType: true, maxTeamSize: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    if (event.eventType !== "TEAM") {
      return NextResponse.json({ error: "This event does not support teams." }, { status: 400 });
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

    const { name } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Team name is required." }, { status: 400 });
    }

    // Generate unique invite code
    let inviteCode = generateInviteCode();
    let attempts = 0;
    while (attempts < 10) {
      const existing = await (prisma as any).eventTeam.findFirst({ where: { inviteCode } });
      if (!existing) break;
      inviteCode = generateInviteCode();
      attempts++;
    }

    const team = await (prisma as any).eventTeam.create({
      data: {
        eventId: event.id,
        name: name.trim(),
        inviteCode,
        leaderId: participant.id,
        members: { connect: { id: participant.id } },
      },
    });

    await (prisma as any).eventParticipant.update({
      where: { id: participant.id },
      data: { teamId: team.id, isTeamLeader: true },
    });

    return NextResponse.json({ message: "Team created!", team });
  } catch (err: any) {
    console.error("[Event Team Create]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
