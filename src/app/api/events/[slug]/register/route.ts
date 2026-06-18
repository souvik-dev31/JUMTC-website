// POST /api/events/[slug]/register
import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    const event = await (prisma as any).event.findUnique({
      where: { slug },
      select: { id: true, hasRegistration: true, registrationOpen: true },
    });

    if (!event || !event.hasRegistration) {
      return NextResponse.json({ error: "Event not found or registration not enabled." }, { status: 404 });
    }

    if (!event.registrationOpen) {
      return NextResponse.json({ error: "Registrations are currently closed." }, { status: 403 });
    }

    // Check if already registered
    const existing = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
    });

    if (existing) {
      return NextResponse.json({ error: "You are already registered for this event." }, { status: 409 });
    }

    const body = await req.json();
    const { name, phone, institution, institutionName, year, department } = body;

    if (!name || !phone || !institution || !year || !department) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return NextResponse.json({ error: "Invalid phone number. Enter a 10-digit Indian mobile number." }, { status: 400 });
    }

    if (institution === "OTHER" && !institutionName) {
      return NextResponse.json({ error: "Please specify your institution name." }, { status: 400 });
    }

    const clerkUser = await currentUser();
    const email = clerkUser?.emailAddresses[0]?.emailAddress?.toLowerCase().trim() || "";

    const qrToken = `EVT-${crypto.randomUUID()}-${crypto.randomBytes(4).toString("hex")}`;

    const participant = await (prisma as any).eventParticipant.create({
      data: {
        eventId: event.id,
        clerkId: userId,
        name: name.trim(),
        email,
        phone: phone.trim(),
        institution,
        institutionName: institution === "OTHER" ? institutionName?.trim() : null,
        year: String(year).trim(),
        department: department.trim(),
        qrToken,
      },
    });

    return NextResponse.json({
      message: "Registration successful!",
      participant: {
        id: participant.id,
        name: participant.name,
        email: participant.email,
      },
    });
  } catch (err: any) {
    console.error("[Event Register]", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
