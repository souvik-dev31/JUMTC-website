// GET/PUT /api/events/[slug]/admin/settings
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
    const event = await (prisma as any).event.findUnique({ where: { slug } });
    if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });

    return NextResponse.json({ event });
  } catch (err) {
    return NextResponse.json({ error: "Failed." }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await verifyAdmin();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { slug } = await params;
    const data = await req.json();

    const event = await (prisma as any).event.update({ where: { slug }, data });
    return NextResponse.json({ event });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update." }, { status: 500 });
  }
}
