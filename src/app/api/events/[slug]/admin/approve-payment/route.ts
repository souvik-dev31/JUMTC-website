// POST /api/events/[slug]/admin/approve-payment
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    const { participantId } = await req.json();

    if (!participantId) {
      return NextResponse.json({ error: "participantId is required." }, { status: 400 });
    }

    const payment = await (prisma as any).eventPayment.update({
      where: { participantId },
      data: { status: "COMPLETED", approvedAt: new Date() },
    });

    return NextResponse.json({ message: "Payment approved.", payment });
  } catch (err) {
    console.error("[Event Approve Payment]", err);
    return NextResponse.json({ error: "Failed to approve payment." }, { status: 500 });
  }
}
