// GET /api/statera/admin/settlement?orderId=xxx
// Fetch settlement status for a specific order from Cashfree

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { cashfree } from "@/lib/cashfree";

export async function GET(req: NextRequest) {
  try {
    // Verify admin auth via Supabase
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }

    const orderId = req.nextUrl.searchParams.get("orderId");
    if (!orderId) {
      return NextResponse.json({ error: "orderId is required." }, { status: 400 });
    }

    // Fetch payments for this order from Cashfree
    let payments: any[] = [];
    try {
      const paymentsResponse = await cashfree.PGOrderFetchPayments(orderId);
      payments = paymentsResponse.data || [];
    } catch (fetchErr: any) {
      // Order not found in Cashfree (404) - could be sandbox/production mismatch or old order
      if (fetchErr?.response?.status === 404) {
        return NextResponse.json({
          orderId,
          settled: false,
          status: "ORDER_NOT_FOUND",
          message: "Order not found in Cashfree. It may have been created in a different environment (sandbox/production) or has expired.",
        });
      }
      throw fetchErr; // Re-throw other errors
    }

    // Find successful payment
    const successfulPayment = payments.find(
      (p: any) => p.payment_status === "SUCCESS"
    );

    if (!successfulPayment) {
      return NextResponse.json({
        orderId,
        settled: false,
        status: "NO_SUCCESSFUL_PAYMENT",
        message: "No successful payment found for this order.",
      });
    }

    const cfPaymentId = successfulPayment.cf_payment_id;

    // Fetch settlement details for this payment
    // Note: Settlement info is available after T+2 days typically
    try {
      // Use PGOrderFetchSettlement to get settlement for the order
      const settlementResponse = await cashfree.PGOrderFetchSettlement(orderId);
      const settlement = settlementResponse.data;

      if (settlement && settlement.cf_settlement_id) {
        return NextResponse.json({
          orderId,
          cfPaymentId,
          settled: true,
          status: "SETTLED",
          settlement: {
            settlementId: settlement.cf_settlement_id,
            amount: settlement.settlement_amount,
            transferId: settlement.transfer_id,
            transferUtr: settlement.transfer_utr,
          },
        });
      }

      return NextResponse.json({
        orderId,
        cfPaymentId,
        settled: false,
        status: "PENDING_SETTLEMENT",
        message: "Payment successful but settlement pending. Usually settles in T+2 days.",
      });
    } catch (settlementErr: any) {
      // If settlement API fails, payment may not be settled yet
      console.log("Settlement API error:", settlementErr?.message);

      return NextResponse.json({
        orderId,
        cfPaymentId,
        settled: false,
        status: "PENDING_SETTLEMENT",
        message: "Settlement pending or not yet available.",
      });
    }
  } catch (error: any) {
    console.error("Settlement check error:", error);

    if (error?.response?.data) {
      return NextResponse.json(
        { error: error.response.data.message || "Cashfree API error." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to check settlement status." },
      { status: 500 }
    );
  }
}
