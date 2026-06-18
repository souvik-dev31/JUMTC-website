// POST /api/statera/login
// DEPRECATED: Authentication is now handled by Clerk.
// This route is kept for backwards compatibility and redirects to the Clerk sign-in page.

import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Login is now handled via Clerk. Please use /statera/sign-in." },
    { status: 410 }
  );
}
