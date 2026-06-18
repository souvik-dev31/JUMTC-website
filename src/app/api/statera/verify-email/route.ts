// POST /api/statera/verify-email
// Verify the 6-digit OTP sent to participant email
// NOTE: Email verification is not currently implemented in the database schema

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // Email verification feature is not currently active
  // The database schema does not have emailVerified, otpCode, otpExpiresAt fields
  return NextResponse.json({ 
    message: "Email verification is not required for this event." 
  });
}
