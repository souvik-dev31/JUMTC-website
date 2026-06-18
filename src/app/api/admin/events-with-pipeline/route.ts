// GET /api/admin/events-with-pipeline
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const events = await (prisma as any).event.findMany({
      where: { hasRegistration: true },
      select: {
        id: true,
        title: true,
        slug: true,
        scanActions: {
          select: { id: true, code: true, label: true, sortOrder: true },
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ events });
  } catch (err) {
    console.error("[Events With Pipeline]", err);
    return NextResponse.json({ error: "Failed to fetch events." }, { status: 500 });
  }
}
