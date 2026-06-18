import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { participantId } = await req.json();

    if (!participantId) {
      return NextResponse.json({ error: "participantId is required" }, { status: 400 });
    }

    const participant = await prisma.stateraParticipant.findUnique({
      where: { id: participantId },
      include: { team: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found" }, { status: 404 });
    }

    return NextResponse.json({
      name: participant.name,
      teamName: participant.team?.name || "No Team",
      qrToken: participant.qrToken || "",
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
