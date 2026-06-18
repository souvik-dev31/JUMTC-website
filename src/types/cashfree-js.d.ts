declare module "@cashfreepayments/cashfree-js" {
  interface CashfreeCheckoutOptions {
    paymentSessionId: string;
    redirectTarget?: "_self" | "_blank" | "_top" | "_modal" | HTMLElement;
  }

  interface CashfreeInstance {
    checkout(options: CashfreeCheckoutOptions): Promise<{ error?: { message: string }; redirect?: boolean; paymentDetails?: any }>;
  }

  interface LoadOptions {
    mode: "sandbox" | "production";
  }

  export function load(options: LoadOptions): Promise<CashfreeInstance | null>;
}
