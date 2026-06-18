// POST /api/statera/admin/approve-qr — Approve or reject a QR payment manually
// Protected: admin only
// Body: { participantId: string, action: "APPROVE" | "REJECT" }

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const { participantId, action } = await req.json();

    if (!participantId || !["APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json(
        { error: "participantId and action ('APPROVE' | 'REJECT') are required." },
        { status: 400 }
      );
    }

    const payment = await (prisma as any).stateraPayment.findUnique({
      where: { participantId },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
    }

    if (!payment.qrTransactionId) {
      return NextResponse.json(
        { error: "This payment was not submitted via QR." },
        { status: 400 }
      );
    }

    if (payment.status === "COMPLETED") {
      return NextResponse.json({ error: "Payment is already approved." }, { status: 400 });
    }

    if (action === "APPROVE") {
      await (prisma as any).stateraPayment.update({
        where: { participantId },
        data: {
          status: "COMPLETED",
          approvedAt: new Date(),
          paidAt: new Date(),
        },
      });

      return NextResponse.json({
        message: "Payment approved. Participant now has access.",
      });
    } else {
      // REJECT — reset back so they can re-submit
      await (prisma as any).stateraPayment.update({
        where: { participantId },
        data: {
          status: "FAILED",
          qrTransactionId: null,
          approvedAt: null,
        },
      });

      return NextResponse.json({
        message: "Payment rejected. Participant can re-submit their transaction ID.",
      });
    }
  } catch (err) {
    console.error("[Admin Approve QR]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
