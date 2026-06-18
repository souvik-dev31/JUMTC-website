// GET /api/statera/me
// Get current participant info from Clerk session

import { NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const participant = await prisma.stateraParticipant.findUnique({
      where: { id: session.participantId },
      include: {
        team: {
          include: {
            members: {
              select: { id: true, name: true, email: true },
            },
          },
        },
        payment: true,
        scans: true,
      },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    return NextResponse.json({
      participant: {
        id: participant.id,
        name: participant.name,
        email: participant.email,
        phone: participant.phone,
        institution: participant.institution,
        year: participant.year,
        department: participant.department,
        foodPreference: participant.foodPreference,
        qrToken: participant.qrToken,
        teamId: participant.teamId,
        payment: participant.payment
          ? {
              status: participant.payment.status,
              amount: participant.payment.amount,
            }
          : null,
        team: participant.team
          ? {
              id: participant.team.id,
              name: participant.team.name,
              inviteCode: participant.team.inviteCode,
              leaderId: participant.team.leaderId,
              members: participant.team.members,
            }
          : null,
        scans: participant.scans,
      },
    });
  } catch (err: any) {
    console.error("[Statera Me]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
