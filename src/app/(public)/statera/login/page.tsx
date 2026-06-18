"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LottieLoader from "@/components/LottieLoader";

// Redirect old /statera/login to Clerk sign-in
export default function StateraLoginRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/statera/sign-in");
  }, [router]);

  return <LottieLoader text="Redirecting..." size="md" />;
}
