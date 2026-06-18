"use client";

import React, { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  Loader2,
  LogOut,
  CreditCard,
  Users,
  Ticket,
  Copy,
  Check,
  UserPlus,
  Crown,
  DoorOpen,
  QrCode,
  UtensilsCrossed,
  Trophy,
} from "lucide-react";
import LottieLoader from "@/components/LottieLoader";
import { load } from "@cashfreepayments/cashfree-js";
import BoardingPass from "@/components/BoardingPass";
import VenueMap from "@/components/VenueMap";

interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  institution: string;
  year: string;
  department: string;
  foodPreference: string | null;
  qrToken: string;
  teamId: string | null;
  team: {
    id: string;
    name: string;
    inviteCode: string;
    leaderId: string | null;
    members: { id: string; name: string; email: string }[];
  } | null;
  payment: {
    id: string;
    status: string;
    amount: number;
    qrTransactionId?: string | null;
  } | null;
  scans: { action: string; scannedAt: string }[];
}

interface ScanStatus {
  action: string;
  label: string;
  scanned: boolean;
  scannedAt: string | null;
}

interface TicketData {
  qrToken: string;
  qrImage: string;
  participant: {
    name: string;
    email: string;
    institution: string;
  };
  scanStatus: ScanStatus[];
}

export default function StateraDashboardPage() {
  return (
    <Suspense
      fallback={
        <LottieLoader />
      }
    >
      <StateraDashboard />
    </Suspense>
  );
}

function StateraDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signOut } = useClerk();
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Team
  const [teamName, setTeamName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [teamSuccess, setTeamSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Payment
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);

  // QR payment mode
  const [paymentMode, setPaymentMode] = useState<"PG" | "QR">("PG");
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [paymentOpen, setPaymentOpen] = useState(true);
  const [qrTxnId, setQrTxnId] = useState("");
  const [qrSubmitting, setQrSubmitting] = useState(false);
  const [qrMessage, setQrMessage] = useState<string | null>(null);

  // Food preference
  const [selectedFood, setSelectedFood] = useState<"VEG" | "NON_VEG" | null>(null);
  const [foodPrefLoading, setFoodPrefLoading] = useState(false);
  const [foodPrefMessage, setFoodPrefMessage] = useState<string | null>(null);

  // Track if we already handled the return URL
  const returnHandled = useRef(false);

  const fetchParticipant = useCallback(async () => {
    try {
      const res = await fetch("/api/statera/me");
      if (res.status === 401) {
        // Not registered yet (signed in via Clerk but no participant record)
        router.push("/statera/register");
        return;
      }
      const data = await res.json();
      if (data.participant) {
        setParticipant(data.participant);
      }
    } catch {
      setError("Failed to load your data.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const fetchTicket = useCallback(async () => {
    try {
      const res = await fetch("/api/statera/tickets");
      if (res.ok) {
        const data = await res.json();
        setTicket(data.ticket || null);
      }
    } catch {
      // ticket not available yet
    }
  }, []);

  useEffect(() => {
    fetchParticipant();
  }, [fetchParticipant]);

  useEffect(() => {
    // Fetch payment mode on mount (public endpoint, no auth needed)
    fetch("/api/statera/payment/mode")
      .then((r) => r.json())
      .then((d) => {
        setPaymentMode(d.paymentMode ?? "PG");
        setQrImageUrl(d.qrImageUrl ?? null);
        setRegistrationOpen(d.registrationOpen ?? true);
        setPaymentOpen(d.paymentOpen ?? true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (participant?.payment?.status === "COMPLETED") {
      fetchTicket();
    }
  }, [participant, fetchTicket]);

  const handleLogout = async () => {
    await signOut({ redirectUrl: "/statera" });
  };

  // ---- Payment ----
  const handlePayment = async () => {
    setPaymentLoading(true);
    setPaymentMessage(null);
    try {
      // Step 1: Create order on our server (which calls Cashfree)
      const createRes = await fetch("/api/statera/payment/create", { method: "POST" });
      const createData = await createRes.json();

      if (!createRes.ok) {
        alert(createData.error || "Failed to create payment.");
        setPaymentLoading(false);
        return;
      }

      // Step 2: Open Cashfree checkout
      const cashfreeMode = (process.env.NEXT_PUBLIC_CASHFREE_MODE || "sandbox") as "sandbox" | "production";
      const cashfreeInstance = await load({ mode: cashfreeMode });

      if (!cashfreeInstance) {
        alert("Failed to load payment gateway. Please try again.");
        setPaymentLoading(false);
        return;
      }

      // This redirects the user to Cashfree's checkout page.
      // After payment, Cashfree redirects back to our return_url (/statera/dashboard?order_id=...)
      const result = await cashfreeInstance.checkout({
        paymentSessionId: createData.paymentSessionId,
        redirectTarget: "_modal",
      });

      // If we reach here, it means the modal was closed or payment completed
      if (result?.error) {
        // Payment failed or user closed modal
        setPaymentMessage(result.error.message || "Payment was cancelled or failed.");
      } else if (result?.redirect) {
        // User is being redirected (for redirect-based checkout)
        // Nothing to do — the page will reload with order_id in URL
      } else {
        // Payment might have completed via modal — verify it
        await verifyPayment(createData.orderId);
      }
    } catch (err) {
      alert("Payment failed. Please try again.");
    } finally {
      setPaymentLoading(false);
    }
  };

  // Verify payment after Cashfree redirect or modal completion
  const verifyPayment = async (orderId: string) => {
    setPaymentLoading(true);
    setPaymentMessage("Verifying payment...");
    try {
      const verifyRes = await fetch("/api/statera/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const verifyData = await verifyRes.json();
      if (verifyRes.ok) {
        setPaymentMessage("✅ Payment successful! Your ticket is ready.");
        // Refresh data
        await fetchParticipant();
        await fetchTicket();
      } else {
        setPaymentMessage(verifyData.error || "Payment verification failed. Please wait a moment and refresh.");
      }
    } catch {
      setPaymentMessage("Could not verify payment. Please refresh the page.");
    } finally {
      setPaymentLoading(false);
    }
  };

  // Handle return from Cashfree redirect checkout (order_id in URL)
  useEffect(() => {
    const orderIdFromUrl = searchParams.get("order_id");
    if (orderIdFromUrl && !returnHandled.current) {
      returnHandled.current = true;
      verifyPayment(orderIdFromUrl);
      // Clean up the URL
      router.replace("/statera/dashboard", { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // ---- QR Payment ----
  const handleQrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQrSubmitting(true);
    setQrMessage(null);
    try {
      const res = await fetch("/api/statera/payment/qr-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: qrTxnId }),
      });
      const data = await res.json();
      if (res.ok) {
        setQrMessage("✅ " + data.message);
        setQrTxnId("");
        await fetchParticipant();
      } else {
        setQrMessage("❌ " + (data.error || "Submission failed."));
      }
    } catch {
      setQrMessage("❌ Something went wrong. Please try again.");
    } finally {
      setQrSubmitting(false);
    }
  };

  // ---- Food Preference ----
  const handleFoodPreference = async (pref: "VEG" | "NON_VEG") => {
    setFoodPrefLoading(true);
    setFoodPrefMessage(null);
    try {
      const res = await fetch("/api/statera/food-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ foodPreference: pref }),
      });
      const data = await res.json();
      if (res.ok) {
        setFoodPrefMessage("✅ " + data.message);
        await fetchParticipant();
      } else {
        setFoodPrefMessage("❌ " + (data.error || "Failed to save."));
      }
    } catch {
      setFoodPrefMessage("❌ Something went wrong. Please try again.");
    } finally {
      setFoodPrefLoading(false);
    }
  };

  // ---- Team ----
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamLoading(true);
    setTeamError(null);
    setTeamSuccess(null);

    try {
      const res = await fetch("/api/statera/team/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTeamError(data.error);
      } else {
        setTeamSuccess(data.message);
        setTeamName("");
        await fetchParticipant();
      }
    } catch {
      setTeamError("Failed to create team.");
    } finally {
      setTeamLoading(false);
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeamLoading(true);
    setTeamError(null);
    setTeamSuccess(null);

    try {
      const res = await fetch("/api/statera/team/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTeamError(data.error);
      } else {
        setTeamSuccess(data.message);
        setInviteCode("");
        await fetchParticipant();
      }
    } catch {
      setTeamError("Failed to join team.");
    } finally {
      setTeamLoading(false);
    }
  };

  const handleLeaveTeam = async () => {
    if (!confirm("Are you sure you want to leave this team?")) return;
    setTeamLoading(true);
    try {
      await fetch("/api/statera/team/leave", { method: "POST" });
      await fetchParticipant();
    } catch {
      setTeamError("Failed to leave team.");
    } finally {
      setTeamLoading(false);
    }
  };

  const copyInviteCode = () => {
    if (participant?.team?.inviteCode) {
      navigator.clipboard.writeText(participant.team.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return <LottieLoader />;
  }

  if (!participant) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <p className="text-neutral-400">Unable to load data. Please login again.</p>
      </main>
    );
  }

  const isPaid = participant.payment?.status === "COMPLETED";
  const hasTeam = !!participant.teamId;

  return (
    <main className="min-h-screen bg-[#0a0a0a] pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Hey, <span className="text-cyan-400">{participant.name.split(" ")[0]}</span> 👋
            </h1>
            <p className="text-neutral-500 text-sm mt-1">
              Statera 2.0 Dashboard
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition-all text-xs sm:text-sm font-medium flex-shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

        {/* Status cards */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8">
          <StatusCard
            icon={<CreditCard className="w-5 h-5" />}
            label="Payment"
            value={isPaid ? "Completed ✅" : "Pending"}
            color={isPaid ? "cyan" : "yellow"}
          />
          <StatusCard
            icon={<Users className="w-5 h-5" />}
            label="Team"
            value={hasTeam ? participant.team!.name : "Not joined"}
            color={hasTeam ? "cyan" : "neutral"}
          />
          <StatusCard
            icon={<Ticket className="w-5 h-5" />}
            label="Ticket"
            value={ticket ? "Ready ✅" : "Not generated"}
            color={ticket ? "cyan" : "neutral"}
          />
        </div>

        {/* Leaderboard quick link */}
        {hasTeam && (
          <button
            onClick={() => router.push("/statera/leaderboard")}
            className="w-full mb-6 flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-cyan-500/10 border border-amber-500/20 hover:border-amber-500/40 rounded-xl transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/20">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                  Team Leaderboard
                </p>
                <p className="text-xs text-neutral-400">
                  View rankings, goals & your team&apos;s progress
                </p>
              </div>
            </div>
            <span className="text-neutral-500 group-hover:text-amber-400 transition-colors text-lg">→</span>
          </button>
        )}

        {/* MOBILE: Quick access button to scroll to boarding pass */}
        {isPaid && ticket && (
          <button
            onClick={() => document.getElementById('boarding-pass-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="sm:hidden w-full mb-6 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20"
          >
            <Ticket className="w-5 h-5" />
            View Your Boarding Pass
          </button>
        )}

        {/* Step-by-step flow */}
        <div className="space-y-6">
          {/* STEP 1: Payment */}
          {!isPaid && (
            <Section title="Step 1 — Complete Payment" icon={<CreditCard className="w-5 h-5 text-cyan-400" />}>
              <p className="text-neutral-400 text-sm mb-4">
                Pay the registration fee to unlock team creation and your event tickets.
              </p>

              {/* ── Payments closed ── */}
              {!paymentOpen ? (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-start gap-3">
                  <span className="text-xl leading-none">🚫</span>
                  <div>
                    <p className="font-semibold mb-1">Payments Closed</p>
                    <p className="text-red-400/80">
                      Payments are no longer being accepted. Please contact the organizers if you
                      believe this is a mistake.
                    </p>
                  </div>
                </div>
              ) : paymentMode === "QR" ? (
                <div>
                  <div className="mb-4 p-3 rounded-xl text-sm bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-start gap-2">
                    <QrCode className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      Our payment gateway is temporarily unavailable. Please pay via the UPI QR code
                      below and enter your <strong>UTR / Transaction ID</strong> to complete
                      registration.
                    </span>
                  </div>

                  {/* QR Image */}
                  {qrImageUrl && (
                    <div className="flex flex-col items-center mb-5 gap-3">
                      <div className="p-3 bg-white rounded-2xl shadow-lg shadow-cyan-500/10 inline-block w-full max-w-[280px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/api/statera/qr-image"
                          alt="UPI Payment QR Code"
                          className="w-full aspect-square object-contain"
                        />
                      </div>
                      {/* UPI ID */}
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-neutral-400 text-xs uppercase tracking-wider">
                          UPI ID
                        </span>
                        <span className="text-white font-mono font-semibold text-base sm:text-lg select-all">
                          saptarshimaity596@okaxis
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Already submitted — show pending notice */}
                  {participant.payment?.status === "PENDING" && participant.payment?.qrTransactionId ? (
                    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm">
                      <p className="font-semibold mb-1">⏳ Awaiting Approval</p>
                      <p>
                        Your transaction ID{" "}
                        <code className="font-mono bg-blue-500/10 px-1.5 py-0.5 rounded text-blue-200">
                          {participant.payment.qrTransactionId}
                        </code>{" "}
                        has been submitted and is pending admin verification.
                      </p>
                    </div>
                  ) : (
                    /* Transaction ID submission form */
                    <form onSubmit={handleQrSubmit} className="space-y-3">
                      {qrMessage && (
                        <div
                          className={`p-3 rounded-xl text-sm ${
                            qrMessage.startsWith("✅")
                              ? "bg-green-500/10 border border-green-500/20 text-green-400"
                              : "bg-red-500/10 border border-red-500/20 text-red-400"
                          }`}
                        >
                          {qrMessage}
                        </div>
                      )}
                      <div>
                        <label className="text-neutral-400 text-xs block mb-1">
                          UPI Transaction ID / UTR Number
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 318202341234 or T2503031234XYZ"
                          value={qrTxnId}
                          onChange={(e) => setQrTxnId(e.target.value.trim())}
                          required
                          minLength={6}
                          className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 text-sm font-mono"
                        />
                        <p className="text-neutral-600 text-xs mt-1">
                          You can find this in your UPI app under recent transactions.
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={qrSubmitting || qrTxnId.length < 6}
                        className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
                      >
                        {qrSubmitting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <QrCode className="w-4 h-4" />
                            Submit Transaction ID
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                /* ── Standard PG mode ── */
                <div>
                  {paymentMessage && (
                    <div className={`mb-4 p-3 rounded-xl text-sm ${
                      paymentMessage.startsWith("✅")
                        ? "bg-green-500/10 border border-green-500/20 text-green-400"
                        : paymentMessage === "Verifying payment..."
                        ? "bg-blue-500/10 border border-blue-500/20 text-blue-400"
                        : "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400"
                    }`}>
                      {paymentMessage}
                    </div>
                  )}
                  <button
                    onClick={handlePayment}
                    disabled={paymentLoading}
                    className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
                  >
                    {paymentLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        Pay ₹{((participant.payment?.amount || 99900) / 100).toFixed(0)}
                      </>
                    )}
                  </button>
                </div>
              ) /* end paymentOpen ternary */}
            </Section>
          )}

          {/* STEP 2: Team */}
          {isPaid && (
            <Section title="Step 2 — Team" icon={<Users className="w-5 h-5 text-cyan-400" />}>
              {teamError && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                  {teamError}
                </div>
              )}
              {teamSuccess && (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm">
                  {teamSuccess}
                </div>
              )}

              {hasTeam ? (
                /* Show team info */
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-lg font-bold text-white">{participant.team!.name}</h3>
                    {participant.team!.leaderId === participant.id && (
                      <span className="flex items-center gap-1 text-yellow-400 text-xs bg-yellow-400/10 px-2 py-0.5 rounded-full">
                        <Crown className="w-3 h-3" /> Leader
                      </span>
                    )}
                  </div>

                  {/* Invite code */}
                  <div className="flex items-center gap-2 mb-4 p-3 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                    <span className="text-neutral-400 text-sm">Invite Code:</span>
                    <code className="text-cyan-400 font-mono font-bold text-lg tracking-wider">
                      {participant.team!.inviteCode}
                    </code>
                    <button
                      onClick={copyInviteCode}
                      className="ml-auto text-neutral-500 hover:text-cyan-400 transition-colors"
                    >
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Members list */}
                  <div className="space-y-2 mb-4">
                    {participant.team!.members.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02]"
                      >
                        <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-sm font-bold">
                          {m.name[0]}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">
                            {m.name}
                            {participant.team!.leaderId === m.id && (
                              <Crown className="w-3 h-3 text-yellow-400 inline ml-1" />
                            )}
                          </p>
                          <p className="text-neutral-500 text-xs">{m.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleLeaveTeam}
                    disabled={teamLoading}
                    className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm transition-colors"
                  >
                    <DoorOpen className="w-4 h-4" />
                    Leave Team
                  </button>
                </div>
              ) : (
                /* Create or join team */
                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Create */}
                  <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4 text-cyan-400" /> Create a Team
                    </h4>
                    <form onSubmit={handleCreateTeam} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Team Name"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        required
                        minLength={2}
                        className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 text-sm"
                      />
                      <button
                        type="submit"
                        disabled={teamLoading}
                        className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-lg text-sm transition-all disabled:opacity-50"
                      >
                        {teamLoading ? "Creating..." : "Create Team"}
                      </button>
                    </form>
                  </div>

                  {/* Join */}
                  <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl">
                    <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-cyan-400" /> Join a Team
                    </h4>
                    <form onSubmit={handleJoinTeam} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Invite Code"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                        required
                        className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 text-sm font-mono tracking-wider text-center"
                      />
                      <button
                        type="submit"
                        disabled={teamLoading}
                        className="w-full py-2.5 border border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 font-bold rounded-lg text-sm transition-all disabled:opacity-50"
                      >
                        {teamLoading ? "Joining..." : "Join Team"}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </Section>
          )}

          {/* Food Preference — only for paid participants */}
          {isPaid && (
            <Section title="Food Preference" icon={<UtensilsCrossed className="w-5 h-5 text-cyan-400" />}>

              {/* Already submitted — locked */}
              {participant.foodPreference ? (
                <div>
                  <p className="text-neutral-400 text-sm mb-4">
                    Your food preference has been submitted.
                  </p>
                  <div className="flex items-center gap-3 p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                    {participant.foodPreference === "NON_VEG" ? (
                      <span className="inline-flex items-center gap-2 text-base font-semibold px-4 py-2 rounded-full bg-red-500/15 text-red-400 border border-red-500/20">
                        🔴 Non-Veg
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-base font-semibold px-4 py-2 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                        🟢 Veg
                      </span>
                    )}
                    <span className="text-neutral-600 text-xs ml-auto">✅ Locked</span>
                  </div>
                </div>
              ) : (
                /* Not yet submitted — selection + submit */
                <div>
                  <p className="text-neutral-400 text-sm mb-1">
                    Select your meal preference for the event.
                  </p>
                  <p className="text-amber-400/80 text-xs mb-4">
                    ⚠️ This cannot be changed once submitted.
                  </p>

                  {foodPrefMessage && (
                    <div
                      className={`mb-4 p-3 rounded-xl text-sm ${
                        foodPrefMessage.startsWith("✅")
                          ? "bg-green-500/10 border border-green-500/20 text-green-400"
                          : "bg-red-500/10 border border-red-500/20 text-red-400"
                      }`}
                    >
                      {foodPrefMessage}
                    </div>
                  )}

                  {/* Toggle buttons */}
                  <div className="flex gap-3 mb-4">
                    <button
                      type="button"
                      onClick={() => setSelectedFood("VEG")}
                      disabled={foodPrefLoading}
                      className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2 ${
                        selectedFood === "VEG"
                          ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30"
                          : "border-white/[0.08] bg-white/[0.03] text-neutral-400 hover:border-white/20"
                      }`}
                    >
                      🟢 Veg
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFood("NON_VEG")}
                      disabled={foodPrefLoading}
                      className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2 ${
                        selectedFood === "NON_VEG"
                          ? "border-red-500 bg-red-500/10 text-red-400 ring-1 ring-red-500/30"
                          : "border-white/[0.08] bg-white/[0.03] text-neutral-400 hover:border-white/20"
                      }`}
                    >
                      🔴 Non-Veg
                    </button>
                  </div>

                  {/* Submit button */}
                  <button
                    onClick={() => selectedFood && handleFoodPreference(selectedFood)}
                    disabled={!selectedFood || foodPrefLoading}
                    className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {foodPrefLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <UtensilsCrossed className="w-4 h-4" />
                        Submit Preference
                      </>
                    )}
                  </button>
                </div>
              )}
            </Section>
          )}

          {/* Your Boarding Pass */}
          {isPaid && ticket && (
            <div id="boarding-pass-section">
              <Section title="Your Boarding Pass" icon={<Ticket className="w-5 h-5 text-cyan-400" />}>
                <p className="text-neutral-400 text-sm mb-4">
                  Your flight to innovation is confirmed! Show this pass at the event entrance.
                </p>
                
                {/* Boarding Pass - directly displayed */}
                <BoardingPass
                  participant={{
                    name: participant.name,
                    email: participant.email,
                    institution: participant.institution,
                    department: participant.department,
                  }}
                  qrImage={ticket.qrImage}
                  qrToken={ticket.qrToken}
                  team={participant.team}
                  teamMemberCount={participant.team?.members?.length ?? 0}
                />

                {/* Scan Status Grid */}
                <div className="border-t border-white/[0.06] pt-4 mt-6">
                  <h4 className="text-white font-semibold text-sm mb-3">Check-in Status </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ticket.scanStatus.map((status) => (
                      <div
                        key={status.action}
                        className={`p-3 rounded-xl border text-left ${
                          status.scanned
                            ? "bg-green-500/5 border-green-500/20"
                            : "bg-white/[0.02] border-white/[0.06]"
                        }`}
                      >
                        <div className="text-lg mb-1">
                          {status.action === "ENTRY" && "🚪"}
                          {status.action === "DAY1_FOOD" && "🍽️"}
                          {status.action === "DAY2_FOOD" && "🍽️"}
                          {status.action === "DAY1_KIT" && "🎒"}
                          {status.action === "DAY2_KIT" && "🎒"}
                          {status.action === "CERTIFICATE" && "📜"}
                        </div>
                        <p className="text-white text-xs font-medium">{status.label}</p>
                        <p className={`text-xs mt-1 ${status.scanned ? "text-green-400" : "text-neutral-500"}`}>
                          {status.scanned ? "✅ Done" : "Pending"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Section>
            </div>

            )}
            {/* {isPaid && <VenueMap />} */}
            {/* this is a test commit */}
        </div>
      </div>
    </main>
  );
}

/* Reusable UI pieces */
function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
      <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
        {icon} {title}
      </h2>
      {children}
    </div>
  );
}

function StatusCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: "cyan" | "yellow" | "neutral";
}) {
  const colors = {
    cyan: "border-cyan-500/20 text-cyan-400",
    yellow: "border-yellow-500/20 text-yellow-400",
    neutral: "border-white/[0.06] text-neutral-500",
  };

  return (
    <div className={`bg-white/[0.02] border rounded-xl p-4 ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-1 opacity-70">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-white font-semibold text-sm">{value}</p>
    </div>
  );
}
