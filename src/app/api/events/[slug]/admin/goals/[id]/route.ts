// PUT/DELETE /api/events/[slug]/admin/goals/[id]
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const user = await verifyAdmin();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { id } = await params;
    const data = await req.json();

    const goal = await (prisma as any).eventGoal.update({ where: { id }, data });
    return NextResponse.json({ goal });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const user = await verifyAdmin();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { id } = await params;
    await (prisma as any).eventGoal.delete({ where: { id } });

    return NextResponse.json({ message: "Deleted." });
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete." }, { status: 500 });
  }
}
