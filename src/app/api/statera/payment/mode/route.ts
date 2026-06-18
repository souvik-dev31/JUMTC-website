// GET /api/statera/payment/mode — Returns current payment mode (PG or QR) and QR image if applicable
// Public endpoint — no auth required

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await (prisma as any).stateraSetting.findUnique({
      where: { id: "statera" },
    });

    // Default to PG if no settings row exists yet
    const paymentMode: string = settings?.paymentMode ?? "PG";
    const qrImageUrl: string | null = settings?.qrImageUrl ?? null;
    const registrationOpen: boolean = settings?.registrationOpen ?? true;
    const paymentOpen: boolean = settings?.paymentOpen ?? true;

    return NextResponse.json({ paymentMode, qrImageUrl, registrationOpen, paymentOpen });
  } catch (err) {
    console.error("[Payment Mode]", err);
    return NextResponse.json({ paymentMode: "PG", qrImageUrl: null, registrationOpen: true, paymentOpen: true });
  }
}
