// POST /api/events/[slug]/food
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
      select: { id: true, foodEnabled: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    if (!event.foodEnabled) {
      return NextResponse.json({ error: "Food preference is not enabled for this event." }, { status: 400 });
    }

    const participant = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
      select: { id: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    const { preference } = await req.json();

    if (!["VEG", "NON_VEG"].includes(preference)) {
      return NextResponse.json({ error: "Invalid preference. Must be VEG or NON_VEG." }, { status: 400 });
    }

    await (prisma as any).eventParticipant.update({
      where: { id: participant.id },
      data: { foodPreference: preference },
    });

    return NextResponse.json({ message: "Food preference updated.", preference });
  } catch (err: any) {
    console.error("[Event Food]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
