// GET /api/statera/admin/id-cards — Returns all paid participants with QR images for admin ID card generation
// Protected: requires Supabase Auth (admin only)

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";
import QRCode from "qrcode";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const participants = await (prisma as any).stateraParticipant.findMany({
      where: { payment: { status: "COMPLETED" } },
      include: { team: { select: { name: true } } },
      orderBy: { name: "asc" },
    });

    const cards = await Promise.all(
      participants.map(async (p: any) => {
        const qrImage = await QRCode.toDataURL(p.qrToken, {
          width: 400,
          margin: 1,
          color: { dark: "#000000", light: "#ffffff" },
        });
        return {
          id: p.id,
          name: p.name,
          teamName: p.team?.name || "No Team",
          qrToken: p.qrToken,
          qrImage,
        };
      })
    );

    return NextResponse.json({ cards });
  } catch (err: any) {
    console.error("[Admin ID Cards]", err);
    return NextResponse.json({ error: "Failed to fetch." }, { status: 500 });
  }
}
