"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp, useUser } from "@clerk/nextjs";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  XCircle,
} from "lucide-react";

export default function StateraSignUpPage() {
  const router = useRouter();
  const { signUp, isLoaded, setActive } = useSignUp();
  const { user, isLoaded: userLoaded } = useUser();

  // Redirect if already signed in
  useEffect(() => {
    if (userLoaded && user) {
      router.replace("/statera/register");
    }
  }, [userLoaded, user, router]);

  const [registrationOpen, setRegistrationOpen] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/statera/payment/mode")
      .then((r) => r.json())
      .then((d) => setRegistrationOpen(d.registrationOpen ?? true))
      .catch(() => setRegistrationOpen(true));
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Submit email + password
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setError(null);

    try {
      await signUp.create({
        emailAddress: email,
        password,
      });

      // Send email verification code
      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      setPendingVerification(true);
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string }[] };
      setError(
        clerkErr.errors?.[0]?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify email code
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setError(null);

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.push("/statera/register");
      } else {
        setError("Verification incomplete. Please try again.");
      }
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string }[] };
      setError(
        clerkErr.errors?.[0]?.message || "Invalid verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-600/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-lg relative z-10">
        <Link
          href="/statera"
          className="inline-flex items-center text-neutral-500 hover:text-cyan-400 transition-colors mb-6 group text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Statera 2.0
        </Link>

        {/* Registrations Closed screen */}
        {registrationOpen === false && (
          <div className="bg-white/[0.03] border border-red-500/20 rounded-2xl p-8 backdrop-blur-sm text-center">
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Registrations Closed
            </h1>
            <p className="text-neutral-400 text-sm mb-6">
              New registrations for Statera 2.0 are currently closed.
              <br />If you already have an account, you can still log in below.
            </p>
            <Link
              href="/statera/sign-in"
              className="inline-block px-8 py-3 border border-white/20 hover:border-cyan-400/50 text-white font-semibold rounded-xl transition-all duration-200 hover:bg-white/5"
            >
              Already registered? Login
            </Link>
          </div>
        )}

        {/* Loading shimmer */}
        {registrationOpen === null && (
          <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8 backdrop-blur-sm flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
          </div>
        )}

        {/* Normal sign-up form */}
        {registrationOpen === true && (
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 sm:p-8 backdrop-blur-sm">
          {!pendingVerification ? (
            <>
              {/* --- Sign-Up Form --- */}
              <div className="text-center mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Sign up for{" "}
                  <span className="text-cyan-400">Statera 2.0</span>
                </h1>
                <p className="text-neutral-500 text-sm mt-2">
                  Create your account to get started
                </p>
              </div>

              {error && (
                <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm"
                  />
                </div>

                {/* Password */}
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password (min 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full pl-10 pr-12 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Continue"
                  )}
                </button>

                <p className="text-center text-neutral-500 text-sm mt-4">
                  Already have an account?{" "}
                  <Link
                    href="/statera/sign-in"
                    className="text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    Sign in
                  </Link>
                </p>
              </form>
            </>
          ) : (
            <>
              {/* --- Email Verification --- */}
              <div className="text-center mb-8">
                <div className="w-14 h-14 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck className="w-7 h-7 text-cyan-400" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">
                  Verify your email
                </h1>
                <p className="text-neutral-500 text-sm mt-2">
                  We sent a verification code to{" "}
                  <span className="text-white">{email}</span>
                </p>
              </div>

              {error && (
                <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center">
                  {error}
                </div>
              )}

              <form onSubmit={handleVerify} className="space-y-4">
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Verification code"
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    required
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm tracking-widest text-center text-lg"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Verify Email"
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPendingVerification(false);
                    setCode("");
                    setError(null);
                  }}
                  className="w-full text-center text-neutral-500 text-sm mt-2 hover:text-cyan-400 transition-colors"
                >
                  ← Back to sign up
                </button>
              </form>
            </>
          )}
        </div>
        )}
      </div>
    </main>
  );
}