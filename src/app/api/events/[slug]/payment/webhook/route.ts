// POST /api/events/[slug]/payment/webhook
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cashfree } from "@/lib/cashfree";

const processedWebhooks = new Set<string>();
const MAX_PROCESSED_WEBHOOKS = 10000;

function markProcessed(key: string) {
  if (processedWebhooks.size >= MAX_PROCESSED_WEBHOOKS) {
    const iterator = processedWebhooks.values();
    const firstKey = iterator.next().value;
    if (firstKey) processedWebhooks.delete(firstKey);
  }
  processedWebhooks.add(key);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const rawBody = await req.text();
    const timestamp = req.headers.get("x-webhook-timestamp") || "";
    const signature = req.headers.get("x-webhook-signature") || "";
    const idempotencyKey = req.headers.get("x-idempotency-key") || "";

    if (idempotencyKey && processedWebhooks.has(idempotencyKey)) {
      return NextResponse.json({ message: "Already processed (idempotency)." });
    }

    try {
      cashfree.PGVerifyWebhookSignature(signature, rawBody, timestamp);
    } catch {
      return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload?.type;

    if (eventType !== "PAYMENT_SUCCESS_WEBHOOK") {
      return NextResponse.json({ message: "Event received." });
    }

    const orderData = payload?.data?.order;
    const paymentData = payload?.data?.payment;
    const orderId = orderData?.order_id;

    if (!orderId) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    const payment = await (prisma as any).eventPayment.findFirst({
      where: { gatewayOrderId: orderId },
    });

    if (!payment) {
      return NextResponse.json({ message: "Order not found, acknowledged." });
    }

    if (payment.status === "COMPLETED") {
      if (idempotencyKey) markProcessed(idempotencyKey);
      return NextResponse.json({ message: "Already processed." });
    }

    await (prisma as any).eventPayment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        gatewayPaymentId: String(paymentData?.cf_payment_id || ""),
        gatewaySignature: signature,
        paidAt: new Date(),
      },
    });

    if (idempotencyKey) markProcessed(idempotencyKey);
    return NextResponse.json({ message: "Webhook processed successfully." });
  } catch (err: any) {
    console.error("[Event Payment Webhook] Error:", err);
    return NextResponse.json({ error: "Internal error." }, { status: 500 });
  }
}
