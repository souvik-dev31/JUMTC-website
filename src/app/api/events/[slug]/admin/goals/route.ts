// GET/POST /api/events/[slug]/admin/goals
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await verifyAdmin();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { slug } = await params;
    const event = await (prisma as any).event.findUnique({ where: { slug }, select: { id: true } });
    if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });

    const goals = await (prisma as any).eventGoal.findMany({
      where: { eventId: event.id },
      include: { completions: true },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({ goals });
  } catch (err) {
    return NextResponse.json({ error: "Failed." }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await verifyAdmin();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { slug } = await params;
    const event = await (prisma as any).event.findUnique({ where: { slug }, select: { id: true } });
    if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });

    const data = await req.json();

    const goal = await (prisma as any).eventGoal.create({
      data: {
        eventId: event.id,
        code: data.code.toUpperCase(),
        title: data.title,
        description: data.description || null,
        category: data.category,
        scoringType: data.scoringType || "FIXED",
        maxPoints: data.maxPoints,
        positionalPoints: data.positionalPoints || null,
        sortOrder: data.sortOrder || 0,
      },
    });

    return NextResponse.json({ goal });
  } catch (err) {
    return NextResponse.json({ error: "Failed to create." }, { status: 500 });
  }
}
