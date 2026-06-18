// POST /api/statera/payment/verify  — Verify payment status with Cashfree
// Called after the user returns from Cashfree checkout

import { NextRequest, NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";
import { cashfree } from "@/lib/cashfree";

// Mapping Cashfree order statuses to our internal statuses
const CASHFREE_STATUS_MAP: Record<string, string> = {
  ACTIVE: "PENDING",
  PAID: "COMPLETED",
  EXPIRED: "FAILED",
  TERMINATED: "FAILED",
  TERMINATION_REQUESTED: "FAILED",
};

export async function POST(req: NextRequest) {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const { orderId } = await req.json();

    if (!orderId) {
      return NextResponse.json({ error: "orderId is required." }, { status: 400 });
    }

    // Validate orderId format (should be alphanumeric with _ and -)
    if (!/^[a-zA-Z0-9_-]+$/.test(orderId)) {
      return NextResponse.json({ error: "Invalid orderId format." }, { status: 400 });
    }

    // Fetch the payment record from our DB
    const payment = await (prisma as any).stateraPayment.findFirst({
      where: { participantId: session.participantId, gatewayOrderId: orderId },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
    }

    // Already verified — return success
    if (payment.status === "COMPLETED") {
      return NextResponse.json({ 
        message: "Payment already verified.",
        status: "COMPLETED"
      });
    }

    // Fetch order status from Cashfree
    // Ref: https://docs.cashfree.com/reference/pgfetchorder
    let cfOrder;
    try {
      const cfResponse = await cashfree.PGFetchOrder(orderId);
      cfOrder = cfResponse.data;
    } catch (cfErr: any) {
      // Handle specific Cashfree errors
      if (cfErr?.response?.data?.code === "order_not_found") {
        return NextResponse.json(
          { error: "Order not found in payment gateway." },
          { status: 404 }
        );
      }
      console.error("[Cashfree Verify] PGFetchOrder error:", cfErr?.response?.data || cfErr);
      return NextResponse.json(
        { error: "Could not verify payment status. Please try again." },
        { status: 502 }
      );
    }

    if (!cfOrder) {
      return NextResponse.json({ error: "Could not fetch order from Cashfree." }, { status: 502 });
    }

    const orderStatus = cfOrder.order_status || "UNKNOWN";
    const internalStatus = CASHFREE_STATUS_MAP[orderStatus] || "PENDING";

    // Check if order is PAID
    if (orderStatus !== "PAID") {
      // Update our record to reflect the actual status
      await (prisma as any).stateraPayment.update({
        where: { id: payment.id },
        data: { status: internalStatus },
      });

      // User-friendly error messages
      const statusMessages: Record<string, string> = {
        ACTIVE: "Payment is still pending. Please complete the payment.",
        EXPIRED: "Payment session has expired. Please initiate a new payment.",
        TERMINATED: "Payment was cancelled.",
        TERMINATION_REQUESTED: "Payment cancellation is in progress.",
      };

      return NextResponse.json(
        {
          error: statusMessages[orderStatus] || `Payment status: ${orderStatus}`,
          orderStatus,
          status: internalStatus,
        },
        { status: 400 }
      );
    }

    // Payment is PAID — update our record
    await (prisma as any).stateraPayment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        gatewayPaymentId: String(cfOrder.cf_order_id || ""),
        paidAt: new Date(),
      },
    });

    console.log(`[Statera Payment Verify] Payment verified for order ${orderId}`);

    return NextResponse.json({ 
      message: "Payment verified! Your ticket is ready.",
      status: "COMPLETED"
    });
  } catch (err: any) {
    console.error("[Statera Payment Verify]", err?.response?.data || err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
