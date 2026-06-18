// POST /api/statera/payment/create  — Create a Cashfree order and return payment_session_id

import { NextRequest, NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";
import { cashfree } from "@/lib/cashfree";

const EVENT_PRICE = 999; // ₹999
const EVENT_PRICE_PAISE = EVENT_PRICE * 100;

// Helper to sanitize customer name (Cashfree doesn't allow special characters)
function sanitizeCustomerName(name: string): string {
  return name.replace(/[^a-zA-Z0-9\s]/g, "").trim() || "Customer";
}

// Helper to validate and format phone (must be 10 digits)
function sanitizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  // Take last 10 digits if longer (e.g., +91 prefix)
  return digits.slice(-10);
}

// Helper to check if an existing Cashfree order is still usable
async function getExistingValidOrder(orderId: string): Promise<{ valid: boolean; paymentSessionId?: string }> {
  try {
    const response = await cashfree.PGFetchOrder(orderId);
    const order = response.data;

    // Order is valid if status is ACTIVE (not expired, not paid, not cancelled)
    if (order?.order_status === "ACTIVE" && order?.payment_session_id) {
      return { valid: true, paymentSessionId: order.payment_session_id };
    }

    return { valid: false };
  } catch (err) {
    // Order doesn't exist or error fetching - create new one
    console.log("[Cashfree] Could not fetch existing order:", orderId);
    return { valid: false };
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    // Block payment if payments are closed
    const settings = await (prisma as any).stateraSetting.findUnique({
      where: { id: "statera" },
    });
    if (settings?.paymentOpen === false) {
      return NextResponse.json(
        { error: "Payments are currently closed. Please contact the organizers." },
        { status: 403 }
      );
    }

    // Check if already paid
    const existingPayment = await (prisma as any).stateraPayment.findUnique({
      where: { participantId: session.participantId },
    });

    if (existingPayment?.status === "COMPLETED") {
      return NextResponse.json({ error: "Payment already completed." }, { status: 400 });
    }

    // If there's an existing pending payment, try to reuse the Cashfree order
    if (existingPayment?.status === "PENDING" && existingPayment?.gatewayOrderId) {
      const existingOrder = await getExistingValidOrder(existingPayment.gatewayOrderId);

      if (existingOrder.valid && existingOrder.paymentSessionId) {
        // Reuse the existing order - no need to create a new one
        console.log("[Statera Payment] Reusing existing order:", existingPayment.gatewayOrderId);
        return NextResponse.json({
          orderId: existingPayment.gatewayOrderId,
          paymentSessionId: existingOrder.paymentSessionId,
          amount: EVENT_PRICE,
          currency: "INR",
          reused: true,
        });
      }
      // Existing order is expired/invalid, we'll create a new one below
    }

    // Get participant details for Cashfree customer_details
    const participant = await (prisma as any).stateraParticipant.findUnique({
      where: { id: session.participantId },
    });

    if (!participant) {
      return NextResponse.json({ error: "Participant not found." }, { status: 404 });
    }

    // Generate a unique order ID (alphanumeric with _ and - only, 3-45 chars)
    const orderId = `STATERA_${Date.now()}_${session.participantId.slice(0, 8)}`;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // Sanitize customer details per Cashfree requirements
    const customerName = sanitizeCustomerName(participant.name);
    const customerPhone = sanitizePhone(participant.phone);

    // Validate phone is 10 digits
    if (customerPhone.length !== 10) {
      return NextResponse.json(
        { error: "Invalid phone number. Please update your profile with a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    // Create order on Cashfree
    // Ref: https://docs.cashfree.com/reference/pgcreateorder
    const orderRequest = {
      order_amount: EVENT_PRICE, // In rupees (e.g., 999 = ₹999)
      order_currency: "INR",
      order_id: orderId,
      customer_details: {
        customer_id: session.participantId, // Required: unique customer ID
        customer_name: customerName, // Optional but recommended
        customer_email: participant.email, // Optional
        customer_phone: customerPhone, // Required: 10-digit phone
      },
      order_meta: {
        return_url: `${appUrl}/statera/dashboard?order_id={order_id}`,
        notify_url: `${appUrl}/api/statera/payment/webhook`,
      },
      order_note: "Statera 2.0 Workshop Registration",
      order_tags: {
        event: "statera_2.0",
        participant_id: session.participantId,
      },
    };

    const response = await cashfree.PGCreateOrder(orderRequest);
    const cfOrder = response.data;

    if (!cfOrder?.payment_session_id) {
      console.error("[Cashfree] Unexpected response:", cfOrder);
      return NextResponse.json(
        { error: "Failed to create payment order." },
        { status: 500 }
      );
    }

    // Save / update payment record in our DB
    if (existingPayment) {
      await (prisma as any).stateraPayment.update({
        where: { participantId: session.participantId },
        data: {
          gatewayOrderId: orderId,
          status: "PENDING",
        },
      });
    } else {
      await (prisma as any).stateraPayment.create({
        data: {
          participantId: session.participantId,
          amount: EVENT_PRICE_PAISE,
          currency: "INR",
          gatewayOrderId: orderId,
          status: "PENDING",
        },
      });
    }

    return NextResponse.json({
      orderId,
      paymentSessionId: cfOrder.payment_session_id,
      amount: EVENT_PRICE,
      currency: "INR",
    });
  } catch (err: any) {
    // Handle Cashfree-specific errors
    if (err?.response?.data) {
      const cfError = err.response.data;
      console.error("[Cashfree] API Error:", cfError);
      
      // Return user-friendly messages for common errors
      if (cfError.code === "customer_details.customer_phone_missing") {
        return NextResponse.json(
          { error: "Please provide a valid phone number." },
          { status: 400 }
        );
      }
      if (cfError.code === "order_amount_invalid") {
        return NextResponse.json(
          { error: "Invalid order amount. Please contact support." },
          { status: 400 }
        );
      }
      
      return NextResponse.json(
        { error: cfError.message || "Payment gateway error." },
        { status: 400 }
      );
    }
    
    console.error("[Statera Payment Create]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
