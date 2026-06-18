// POST /api/statera/register
// Register a new Statera 2.0 participant linked to their Clerk account

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import { getStateraSession } from "@/lib/statera-auth";

export async function POST(req: NextRequest) {
  try {
    // Must be signed in via Clerk
    const session = await getStateraSession();
    if (!session || !session.clerkId) {
      return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
    }

    // Block registration if closed
    const settings = await (prisma as any).stateraSetting.findUnique({
      where: { id: "statera" },
    });
    if (settings?.registrationOpen === false) {
      return NextResponse.json(
        { error: "Registrations are currently closed." },
        { status: 403 }
      );
    }

    // Check if already registered
    const existingByClerk = await prisma.stateraParticipant.findUnique({
      where: { clerkId: session.clerkId },
    });
    if (existingByClerk) {
      return NextResponse.json({ error: "You are already registered." }, { status: 409 });
    }

    const body = await req.json();
    const { name, phone, institution, institutionName, year, department } = body;

    // ---------- validation ----------
    if (!name || !phone || !institution || !year || !department) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return NextResponse.json({ error: "Invalid phone number. Enter 10-digit Indian mobile number." }, { status: 400 });
    }

    if (institution === "OTHER" && !institutionName) {
      return NextResponse.json({ error: "Please specify your institution name." }, { status: 400 });
    }

    // Use the email from Clerk
    const email = session.email.toLowerCase().trim();

    // ---------- check duplicate email ----------
    const existingByEmail = await prisma.stateraParticipant.findUnique({ where: { email } });
    if (existingByEmail) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    // ---------- generate QR token ----------
    const qrToken = `STR-${crypto.randomUUID()}-${crypto.randomBytes(4).toString("hex")}`;

    // ---------- create participant linked to Clerk user ----------
    const participant = await prisma.stateraParticipant.create({
      data: {
        clerkId: session.clerkId,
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
    console.error("[Statera Register]", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
