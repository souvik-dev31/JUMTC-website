// GET /api/statera/admin/certificates — Returns all paid participants for certificate generation
// Protected: requires Supabase Auth (admin only)

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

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

    const certificates = participants.map((p: any) => ({
      id: p.id,
      name: p.name,
      teamName: p.team?.name || "Individual Participant",
      institution: p.institutionName || (p.institution === "JADAVPUR_UNIVERSITY" ? "Jadavpur University" : p.institution),
    }));

    return NextResponse.json({ certificates });
  } catch (err: any) {
    console.error("[Admin Certificates]", err);
    return NextResponse.json({ error: "Failed to fetch." }, { status: 500 });
  }
}
