// POST /api/events/[slug]/payment/verify
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { cashfree } from "@/lib/cashfree";

const CASHFREE_STATUS_MAP: Record<string, string> = {
  ACTIVE: "PENDING",
  PAID: "COMPLETED",
  EXPIRED: "FAILED",
  TERMINATED: "FAILED",
  TERMINATION_REQUESTED: "FAILED",
};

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
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const participant = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
      select: { id: true },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered." }, { status: 404 });
    }

    const { orderId } = await req.json();

    if (!orderId || !/^[a-zA-Z0-9_-]+$/.test(orderId)) {
      return NextResponse.json({ error: "Invalid orderId." }, { status: 400 });
    }

    const payment = await (prisma as any).eventPayment.findFirst({
      where: { participantId: participant.id, gatewayOrderId: orderId },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
    }

    if (payment.status === "COMPLETED") {
      return NextResponse.json({ message: "Payment already verified.", status: "COMPLETED" });
    }

    let cfOrder;
    try {
      const cfResponse = await cashfree.PGFetchOrder(orderId);
      cfOrder = cfResponse.data;
    } catch (cfErr: any) {
      return NextResponse.json({ error: "Could not verify payment status." }, { status: 502 });
    }

    if (!cfOrder) {
      return NextResponse.json({ error: "Could not fetch order from Cashfree." }, { status: 502 });
    }

    const orderStatus = cfOrder.order_status || "UNKNOWN";
    const internalStatus = CASHFREE_STATUS_MAP[orderStatus] || "PENDING";

    if (orderStatus !== "PAID") {
      await (prisma as any).eventPayment.update({
        where: { id: payment.id },
        data: { status: internalStatus },
      });
      const statusMessages: Record<string, string> = {
        ACTIVE: "Payment is still pending.",
        EXPIRED: "Payment session expired.",
        TERMINATED: "Payment was cancelled.",
      };
      return NextResponse.json({ error: statusMessages[orderStatus] || `Payment status: ${orderStatus}`, status: internalStatus }, { status: 400 });
    }

    await (prisma as any).eventPayment.update({
      where: { id: payment.id },
      data: { status: "COMPLETED", paidAt: new Date() },
    });

    return NextResponse.json({ message: "Payment verified!", status: "COMPLETED" });
  } catch (err: any) {
    console.error("[Event Payment Verify]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
