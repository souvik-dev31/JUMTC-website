// POST /api/events/[slug]/payment/create
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { cashfree } from "@/lib/cashfree";

function sanitizeCustomerName(name: string): string {
  return name.replace(/[^a-zA-Z0-9\s]/g, "").trim() || "Customer";
}

function sanitizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-10);
}

async function getExistingValidOrder(orderId: string): Promise<{ valid: boolean; paymentSessionId?: string }> {
  try {
    const response = await cashfree.PGFetchOrder(orderId);
    const order = response.data;
    if (order?.order_status === "ACTIVE" && order?.payment_session_id) {
      return { valid: true, paymentSessionId: order.payment_session_id };
    }
    return { valid: false };
  } catch {
    return { valid: false };
  }
}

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
      select: { id: true, paymentEnabled: true, paymentOpen: true, paymentAmount: true, paymentMode: true },
    });

    if (!event || !event.paymentEnabled) {
      return NextResponse.json({ error: "Payment not enabled for this event." }, { status: 400 });
    }

    if (!event.paymentOpen) {
      return NextResponse.json({ error: "Payments are currently closed." }, { status: 403 });
    }

    if (event.paymentMode !== "PG") {
      return NextResponse.json({ error: "Payment gateway not enabled for this event." }, { status: 400 });
    }

    const participant = await (prisma as any).eventParticipant.findUnique({
      where: { eventId_clerkId: { eventId: event.id, clerkId: userId } },
    });

    if (!participant) {
      return NextResponse.json({ error: "Not registered for this event." }, { status: 404 });
    }

    // Check existing payment
    const existingPayment = await (prisma as any).eventPayment.findUnique({
      where: { participantId: participant.id },
    });

    if (existingPayment?.status === "COMPLETED") {
      return NextResponse.json({ error: "Payment already completed." }, { status: 400 });
    }

    // Try to reuse existing pending order
    if (existingPayment?.status === "PENDING" && existingPayment?.gatewayOrderId) {
      const existingOrder = await getExistingValidOrder(existingPayment.gatewayOrderId);
      if (existingOrder.valid && existingOrder.paymentSessionId) {
        return NextResponse.json({
          orderId: existingPayment.gatewayOrderId,
          paymentSessionId: existingOrder.paymentSessionId,
          amount: event.paymentAmount,
          currency: "INR",
          reused: true,
        });
      }
    }

    const amount = event.paymentAmount || 0;
    const orderId = `EVT_${slug.toUpperCase().slice(0, 10)}_${Date.now()}_${participant.id.slice(0, 8)}`;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const customerName = sanitizeCustomerName(participant.name);
    const customerPhone = sanitizePhone(participant.phone);

    if (customerPhone.length !== 10) {
      return NextResponse.json({ error: "Invalid phone number." }, { status: 400 });
    }

    const orderRequest = {
      order_amount: amount,
      order_currency: "INR",
      order_id: orderId,
      customer_details: {
        customer_id: participant.id,
        customer_name: customerName,
        customer_email: participant.email,
        customer_phone: customerPhone,
      },
      order_meta: {
        return_url: `${appUrl}/events/${slug}/dashboard?order_id={order_id}`,
        notify_url: `${appUrl}/api/events/${slug}/payment/webhook`,
      },
      order_note: `Event Registration: ${slug}`,
    };

    const response = await cashfree.PGCreateOrder(orderRequest);
    const cfOrder = response.data;

    if (!cfOrder?.payment_session_id) {
      return NextResponse.json({ error: "Failed to create payment order." }, { status: 500 });
    }

    if (existingPayment) {
      await (prisma as any).eventPayment.update({
        where: { participantId: participant.id },
        data: { gatewayOrderId: orderId, status: "PENDING" },
      });
    } else {
      await (prisma as any).eventPayment.create({
        data: {
          participantId: participant.id,
          eventId: event.id,
          amount: amount * 100,
          currency: "INR",
          status: "PENDING",
          paymentMode: "PG",
          gatewayOrderId: orderId,
        },
      });
    }

    return NextResponse.json({
      orderId,
      paymentSessionId: cfOrder.payment_session_id,
      amount,
      currency: "INR",
    });
  } catch (err: any) {
    if (err?.response?.data) {
      const cfError = err.response.data;
      return NextResponse.json({ error: cfError.message || "Payment gateway error." }, { status: 400 });
    }
    console.error("[Event Payment Create]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
