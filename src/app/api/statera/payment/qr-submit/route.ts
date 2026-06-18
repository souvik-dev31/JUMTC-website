// POST /api/statera/payment/qr-submit — Submit a UPI transaction ID for manual QR payment
// Only works when payment mode is "QR"

import { NextRequest, NextResponse } from "next/server";
import { getStateraParticipantSession } from "@/lib/statera-auth";
import { prisma } from "@/lib/prisma";

const EVENT_PRICE_PAISE = 999 * 100; // ₹999 in paise

export async function POST(req: NextRequest) {
  try {
    const session = await getStateraParticipantSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    // Check that QR mode is active and registrations are open
    const settings = await (prisma as any).stateraSetting.findUnique({
      where: { id: "statera" },
    });
    if (!settings || settings.paymentMode !== "QR") {
      return NextResponse.json(
        { error: "QR payment mode is not currently active." },
        { status: 400 }
      );
    }
    if (settings.paymentOpen === false) {
      return NextResponse.json(
        { error: "Payments are currently closed. Please contact the organizers." },
        { status: 403 }
      );
    }

    const { transactionId } = await req.json();
    if (!transactionId || typeof transactionId !== "string" || transactionId.trim().length < 6) {
      return NextResponse.json(
        { error: "Please enter a valid transaction ID (at least 6 characters)." },
        { status: 400 }
      );
    }

    const trimmedTxnId = transactionId.trim();

    // Check if already paid
    const existingPayment = await (prisma as any).stateraPayment.findUnique({
      where: { participantId: session.participantId },
    });

    if (existingPayment?.status === "COMPLETED") {
      return NextResponse.json({ error: "Payment already completed." }, { status: 400 });
    }

    // Check if transaction ID is already used by someone else
    const duplicate = await (prisma as any).stateraPayment.findFirst({
      where: { qrTransactionId: trimmedTxnId },
    });
    if (duplicate && duplicate.participantId !== session.participantId) {
      return NextResponse.json(
        { error: "This transaction ID has already been submitted by another participant." },
        { status: 400 }
      );
    }

    // Upsert payment record with PENDING status and transaction ID
    if (existingPayment) {
      await (prisma as any).stateraPayment.update({
        where: { participantId: session.participantId },
        data: {
          qrTransactionId: trimmedTxnId,
          status: "PENDING",
          gatewayOrderId: null,
          gatewayPaymentId: null,
        },
      });
    } else {
      await (prisma as any).stateraPayment.create({
        data: {
          participantId: session.participantId,
          amount: EVENT_PRICE_PAISE,
          currency: "INR",
          status: "PENDING",
          qrTransactionId: trimmedTxnId,
        },
      });
    }

    return NextResponse.json({
      message: "Transaction ID submitted successfully. Awaiting admin approval.",
    });
  } catch (err: any) {
    console.error("[QR Payment Submit]", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
