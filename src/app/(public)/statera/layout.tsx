// src/app/(public)/statera/layout.tsx
import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Statera 2.0 — Mechatronics Workshop | JUMTC",
  description:
    "Register for Statera 2.0, the flagship mechatronics workshop by JU Mechatronics Club. Hands-on sessions, team challenges, and more.",
};

export default function StateraLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      {children}
    </ClerkProvider>
  );
}
