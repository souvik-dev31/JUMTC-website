// POST /api/statera/admin/bonus — Award bonus points to a team
// DELETE /api/statera/admin/bonus?id=xxx — Remove a bonus
// Protected: admin only

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function POST(req: NextRequest) {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const { teamId, title, description, points } = await req.json();

    if (!teamId || !title || points === undefined) {
      return NextResponse.json(
        { error: "teamId, title, and points are required." },
        { status: 400 }
      );
    }

    const bonus = await (prisma as any).stateraBonus.create({
      data: {
        teamId,
        title,
        description: description || null,
        points: parseInt(points),
        awardedBy: user.email || user.id,
      },
      include: {
        team: { select: { name: true } },
      },
    });

    return NextResponse.json({
      bonus,
      message: `Awarded ${points} bonus pts to ${bonus.team.name} for "${title}"`,
    });
  } catch (error) {
    console.error("Bonus award error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Bonus id is required." }, { status: 400 });
    }

    await (prisma as any).stateraBonus.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Bonus delete error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
