// POST /api/statera/logout
// DEPRECATED: Sign-out is now handled by Clerk.
// Use the Clerk <SignOutButton> component or redirect to /statera/sign-in.

import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Logout is now handled via Clerk." },
    { status: 410 }
  );
}
