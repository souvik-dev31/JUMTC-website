// CRUD /api/statera/admin/goals — Manage leaderboard goals
// GET: list all goals | POST: create a goal
// Protected: admin only

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const goals = await (prisma as any).stateraGoal.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        completions: {
          include: {
            team: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return NextResponse.json({ goals });
  } catch (error) {
    console.error("Goals fetch error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const body = await req.json();
    const { code, title, description, category, scoringType, maxPoints, positionalPoints, sortOrder } = body;

    if (!code || !title || !description || !category || !scoringType || maxPoints === undefined) {
      return NextResponse.json(
        { error: "code, title, description, category, scoringType, and maxPoints are required." },
        { status: 400 }
      );
    }

    const goal = await (prisma as any).stateraGoal.create({
      data: {
        code,
        title,
        description,
        category,
        scoringType,
        maxPoints: parseInt(maxPoints),
        positionalPoints: positionalPoints || null,
        sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : 0,
      },
    });

    return NextResponse.json({ goal }, { status: 201 });
  } catch (error: any) {
    console.error("Goal create error:", error);
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "A goal with this code already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await verifyAdmin();
    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: "Goal id is required." }, { status: 400 });
    }

    if (updateData.maxPoints !== undefined) {
      updateData.maxPoints = parseInt(updateData.maxPoints);
    }
    if (updateData.sortOrder !== undefined) {
      updateData.sortOrder = parseInt(updateData.sortOrder);
    }

    const goal = await (prisma as any).stateraGoal.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ goal });
  } catch (error) {
    console.error("Goal update error:", error);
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
      return NextResponse.json({ error: "Goal id is required." }, { status: 400 });
    }

    await (prisma as any).stateraGoal.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Goal delete error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
