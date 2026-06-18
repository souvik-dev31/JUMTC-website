// POST /api/statera/food-preference
// Allow paid participants to set their food preference (VEG or NON_VEG)

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStateraParticipantSession } from "@/lib/statera-auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const participant = await prisma.stateraParticipant.findUnique({
      where: { id: session.participantId },
      include: { payment: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    // Only paid participants can set food preference
    if (participant.payment?.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Please complete payment first." },
        { status: 403 }
      );
    }

    // Once set, food preference cannot be changed by the user
    if (participant.foodPreference) {
      return NextResponse.json(
        { error: "Food preference has already been submitted and cannot be changed." },
        { status: 409 }
      );
    }

    const body = await req.json();
    const { foodPreference } = body;

    const validOptions = ["VEG", "NON_VEG"];
    if (!foodPreference || !validOptions.includes(foodPreference)) {
      return NextResponse.json(
        { error: "Please select a valid food preference (VEG or NON_VEG)." },
        { status: 400 }
      );
    }

    await prisma.stateraParticipant.update({
      where: { id: participant.id },
      data: { foodPreference },
    });

    return NextResponse.json({
      message: "Food preference saved!",
      foodPreference,
    });
  } catch (err: any) {
    console.error("[Statera Food Preference]", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
