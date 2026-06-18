// POST /api/statera/payment/webhook — Cashfree webhook receiver
// Cashfree sends POST requests here when payment events occur.
// Configure this URL in your Cashfree dashboard under Developers > Webhooks.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cashfree } from "@/lib/cashfree";

// Simple in-memory store for idempotency (use Redis in production)
const processedWebhooks = new Set<string>();
const MAX_PROCESSED_WEBHOOKS = 10000; // Prevent memory leak

export async function POST(req: NextRequest) {
  try {
    // Read the raw body for signature verification
    const rawBody = await req.text();
    const timestamp = req.headers.get("x-webhook-timestamp") || "";
    const signature = req.headers.get("x-webhook-signature") || "";
    const idempotencyKey = req.headers.get("x-idempotency-key") || "";

    // Check idempotency key to prevent duplicate processing
    // This handles cases where Cashfree retries webhooks
    if (idempotencyKey && processedWebhooks.has(idempotencyKey)) {
      console.log(`[Cashfree Webhook] Duplicate webhook, idempotency key: ${idempotencyKey}`);
      return NextResponse.json({ message: "Already processed (idempotency)." });
    }

    // Verify webhook signature
    // The SDK uses HMAC-SHA256 with: timestamp + rawBody
    try {
      cashfree.PGVerifyWebhookSignature(signature, rawBody, timestamp);
    } catch (err) {
      console.error("[Cashfree Webhook] Signature verification failed:", err);
      return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload?.type;

    // We only care about successful payment events
    if (eventType !== "PAYMENT_SUCCESS_WEBHOOK") {
      // Acknowledge other events without processing
      console.log(`[Cashfree Webhook] Ignoring event type: ${eventType}`);
      return NextResponse.json({ message: "Event received." });
    }

    const orderData = payload?.data?.order;
    const paymentData = payload?.data?.payment;
    const orderId = orderData?.order_id;

    if (!orderId) {
      console.error("[Cashfree Webhook] Missing order_id in payload");
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    // Find the payment record
    const payment = await (prisma as any).stateraPayment.findFirst({
      where: { gatewayOrderId: orderId },
    });

    if (!payment) {
      console.error(`[Cashfree Webhook] No payment record for order ${orderId}`);
      // Return 200 to prevent Cashfree from retrying for orders we don't have
      return NextResponse.json({ message: "Order not found, acknowledged." });
    }

    // Already processed — idempotent (double-check in DB)
    if (payment.status === "COMPLETED") {
      // Mark idempotency key as processed
      if (idempotencyKey) {
        markProcessed(idempotencyKey);
      }
      return NextResponse.json({ message: "Already processed." });
    }

    // Update payment status
    await (prisma as any).stateraPayment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        gatewayPaymentId: String(paymentData?.cf_payment_id || ""),
        gatewaySignature: signature,
        paidAt: new Date(),
      },
    });

    // Mark idempotency key as processed
    if (idempotencyKey) {
      markProcessed(idempotencyKey);
    }

    console.log(`[Cashfree Webhook] Payment verified for order ${orderId}, payment_id: ${paymentData?.cf_payment_id}`);
    return NextResponse.json({ message: "Webhook processed successfully." });
  } catch (err: any) {
    console.error("[Cashfree Webhook] Error:", err);
    // Return 500 so Cashfree retries
    return NextResponse.json({ error: "Internal error." }, { status: 500 });
  }
}

// Helper to add idempotency key with memory limit
function markProcessed(key: string) {
  // Clear some entries if we're at the limit to prevent memory leak
  if (processedWebhooks.size >= MAX_PROCESSED_WEBHOOKS) {
    const iterator = processedWebhooks.values();
    const firstKey = iterator.next().value;
    if (firstKey) processedWebhooks.delete(firstKey);
  }
  processedWebhooks.add(key);
}
