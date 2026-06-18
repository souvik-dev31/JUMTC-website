// Server-side Cashfree PG helper
// Uses the cashfree-pg Node SDK (v5+)

import { Cashfree, CFEnvironment } from "cashfree-pg";

function getCashfreeInstance() {
  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const mode = process.env.NEXT_PUBLIC_CASHFREE_MODE || "sandbox";

  if (!appId || !secretKey) {
    throw new Error(
      "Missing CASHFREE_APP_ID or CASHFREE_SECRET_KEY environment variables."
    );
  }

  const environment =
    mode === "production" ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX;

  return new Cashfree(environment, appId, secretKey);
}

export const cashfree = getCashfreeInstance();
