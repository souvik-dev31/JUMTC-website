// GET/POST /api/events/[slug]/admin/scan-actions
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

    const scanActions = await (prisma as any).eventScanAction.findMany({
      where: { eventId: event.id },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({ scanActions });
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

    const { code, label, sortOrder } = await req.json();

    const action = await (prisma as any).eventScanAction.create({
      data: {
        eventId: event.id,
        code: code.toUpperCase(),
        label,
        sortOrder: sortOrder || 0,
      },
    });

    return NextResponse.json({ action });
  } catch (err) {
    return NextResponse.json({ error: "Failed to create." }, { status: 500 });
  }
}
