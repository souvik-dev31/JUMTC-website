// POST /api/events/[slug]/payment/qr-submit
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const event = await (prisma as any).event.findUnique({
      where: { slug },
      select: { id: true, paymentEnabled: true, paymentOpen: true, paymentMode: true, paymentAmount: true },
    });

    if (!event || !event.paymentEnabled) {
      return NextResponse.json({ error: "Payment not enabled." }, { status: 400 });
    }

    if (!event.paymentOpen) {
      return NextResponse.json({ error: "Payments are currently closed." }, { status: 403 });
    }

    if (event.paymentMode !== "QR") {
      return NextResponse.json({ error: "QR payment not enabled for this event." }, { status: 400 });
    }

    const participant = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
      select: { id: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    const existingPayment = await (prisma as any).eventPayment.findUnique({
      where: { participantId: participant.id },
    });

    if (existingPayment?.status === "COMPLETED") {
      return NextResponse.json({ error: "Payment already completed." }, { status: 400 });
    }

    const { transactionId } = await req.json();

    if (!transactionId || !transactionId.trim()) {
      return NextResponse.json({ error: "Transaction ID is required." }, { status: 400 });
    }

    if (existingPayment) {
      await (prisma as any).eventPayment.update({
        where: { participantId: participant.id },
        data: {
          status: "PENDING",
          qrTransactionId: transactionId.trim(),
          paymentMode: "QR",
        },
      });
    } else {
      await (prisma as any).eventPayment.create({
        data: {
          participantId: participant.id,
          eventId: event.id,
          amount: (event.paymentAmount || 0) * 100,
          currency: "INR",
          status: "PENDING",
          paymentMode: "QR",
          qrTransactionId: transactionId.trim(),
        },
      });
    }

    return NextResponse.json({ message: "Payment submitted for review. You will be notified once approved." });
  } catch (err: any) {
    console.error("[Event QR Submit]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
