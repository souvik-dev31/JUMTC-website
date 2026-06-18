// GET  /api/statera/admin/settings — Fetch current payment mode settings
// POST /api/statera/admin/settings — Update payment mode (PG/QR) and optionally QR image URL
// Protected: admin only

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  try {
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const settings = await (prisma as any).stateraSetting.findUnique({
      where: { id: "statera" },
    });

    return NextResponse.json({
      paymentMode: settings?.paymentMode ?? "PG",
      qrImageUrl: settings?.qrImageUrl ?? null,
      registrationOpen: settings?.registrationOpen ?? true,
      paymentOpen: settings?.paymentOpen ?? true,
      updatedAt: settings?.updatedAt ?? null,
    });
  } catch (err) {
    console.error("[Admin Settings GET]", err);
    return NextResponse.json({ error: "Failed to fetch settings." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const body = await req.json();
    const { paymentMode, qrImageUrl, registrationOpen, paymentOpen } = body;

    if (!paymentMode || !["PG", "QR"].includes(paymentMode)) {
      return NextResponse.json(
        { error: "paymentMode must be 'PG' or 'QR'." },
        { status: 400 }
      );
    }

    if (paymentMode === "QR" && !qrImageUrl) {
      return NextResponse.json(
        { error: "qrImageUrl is required when switching to QR mode." },
        { status: 400 }
      );
    }

    const settings = await (prisma as any).stateraSetting.upsert({
      where: { id: "statera" },
      create: {
        id: "statera",
        paymentMode,
        qrImageUrl: qrImageUrl ?? null,
        registrationOpen: registrationOpen ?? true,
        paymentOpen: paymentOpen ?? true,
      },
      update: {
        paymentMode,
        qrImageUrl: paymentMode === "QR" ? qrImageUrl : null,
        ...(registrationOpen !== undefined && { registrationOpen }),
        ...(paymentOpen !== undefined && { paymentOpen }),
      },
    });

    return NextResponse.json({
      message: `Settings updated.`,
      paymentMode: settings.paymentMode,
      qrImageUrl: settings.qrImageUrl,
      registrationOpen: settings.registrationOpen,
      paymentOpen: settings.paymentOpen,
    });
  } catch (err) {
    console.error("[Admin Settings POST]", err);
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
