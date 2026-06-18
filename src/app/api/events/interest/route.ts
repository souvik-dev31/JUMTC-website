import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = body?.email?.trim();
    const eventId = body?.eventId?.trim();

    if (!email || !eventId) {
      return NextResponse.json(
        { error: "Email and event ID are required" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    // Check if event exists
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // Check if already registered
    const existing = await prisma.eventInterest.findFirst({
      where: { email, eventId },
    });

    if (existing) {
      return NextResponse.json({
        success: true,
        message: "You're already on the list!",
      });
    }

    // Create new interest record
    await prisma.eventInterest.create({
      data: { email, eventId },
    });

    return NextResponse.json({
      success: true,
      message: "You're on the list!",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    console.error("Error registering interest:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
