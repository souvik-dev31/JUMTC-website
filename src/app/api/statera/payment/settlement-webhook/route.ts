// POST /api/statera/payment/settlement-webhook
// Webhook endpoint for Cashfree settlement notifications
// Docs: https://docs.cashfree.com/docs/settlement-webhooks

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

// Verify Cashfree webhook signature
function verifyWebhookSignature(
  payload: string,
  signature: string,
  timestamp: string
): boolean {
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  if (!secretKey) {
    console.error("CASHFREE_SECRET_KEY not configured");
    return false;
  }

  try {
    // Cashfree signature format: timestamp + payload
    const signedPayload = timestamp + payload;
    const expectedSignature = crypto
      .createHmac("sha256", secretKey)
      .update(signedPayload)
      .digest("base64");

    return signature === expectedSignature;
  } catch (err) {
    console.error("Webhook signature verification error:", err);
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-webhook-signature") || "";
    const timestamp = req.headers.get("x-webhook-timestamp") || "";

    // Verify signature in production
    if (process.env.NODE_ENV === "production") {
      if (!verifyWebhookSignature(rawBody, signature, timestamp)) {
        console.error("[Settlement Webhook] Invalid signature");
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    console.log("[Settlement Webhook] Received:", JSON.stringify(payload, null, 2));

    // Cashfree settlement webhook event types:
    // - SETTLEMENT_INITIATED: Settlement process started
    // - SETTLEMENT_SUCCESS: Money transferred to your bank
    // - SETTLEMENT_FAILED: Settlement failed
    // - SETTLEMENT_REVERSED: Settlement reversed/refunded
    const eventType = payload.type;
    const data = payload.data;

    if (!data) {
      console.log("[Settlement Webhook] No data in payload");
      return NextResponse.json({ status: "ignored", reason: "no data" });
    }

    // Map event type to settlement status
    const statusMap: Record<string, string> = {
      SETTLEMENT_INITIATED: "PENDING",
      SETTLEMENT_SUCCESS: "SETTLED",
      SETTLEMENT_FAILED: "FAILED",
      SETTLEMENT_REVERSED: "REVERSED",
      // Legacy event names (just in case)
      SETTLEMENT: "SETTLED",
      SETTLEMENT_PROCESSED: "SETTLED",
    };

    const settlementStatus = statusMap[eventType];

    if (!settlementStatus) {
      console.log("[Settlement Webhook] Unhandled event type:", eventType);
      return NextResponse.json({ status: "ignored", eventType });
    }

    // Handle settlement events
    const {
      order_id,
      cf_payment_id,
      cf_settlement_id,
      settlement_amount,
      settlement_utr,
      settled_on,
      reason, // For failed/reversed events
    } = data;

    if (!order_id) {
      console.log("[Settlement Webhook] No order_id in settlement data");
      return NextResponse.json({ status: "ignored", reason: "no order_id" });
    }

    // Find payment by gatewayOrderId
    const payment = await (prisma as any).stateraPayment.findFirst({
      where: { gatewayOrderId: order_id },
    });

    if (!payment) {
      console.log("[Settlement Webhook] Payment not found for order:", order_id);
      return NextResponse.json({ status: "ignored", reason: "payment not found" });
    }

    // Update payment with settlement info
    await (prisma as any).stateraPayment.update({
      where: { id: payment.id },
      data: {
        settlementStatus,
        settlementId: cf_settlement_id?.toString(),
        settlementAmount: settlement_amount ? Math.round(settlement_amount * 100) : null, // Convert to paise
        settlementUtr: settlement_utr || reason, // Store UTR or failure reason
        settledAt: settled_on ? new Date(settled_on) : (settlementStatus === "SETTLED" ? new Date() : null),
      },
    });

    console.log(`[Settlement Webhook] Updated payment: ${payment.id}, Order: ${order_id}, Status: ${settlementStatus}`);
    return NextResponse.json({ status: "success", orderId: order_id, settlementStatus });
  } catch (error: any) {
    console.error("[Settlement Webhook] Error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
