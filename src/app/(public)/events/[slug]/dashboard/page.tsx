"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import Link from "next/link";
import {
  Loader2,
  LogOut,
  CreditCard,
  Users,
  Ticket,
  Copy,
  Check,
  Crown,
  DoorOpen,
  QrCode,
  UtensilsCrossed,
  Trophy,
  UserPlus,
} from "lucide-react";
import LottieLoader from "@/components/LottieLoader";
import { load } from "@cashfreepayments/cashfree-js";
import BoardingPass from "@/components/BoardingPass";

interface TicketData {
  qrToken: string;
  qrImage: string;
  scanStatus: { actionId: string; code: string; label: string; scanned: boolean; scannedAt: string | null }[];
}

interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  institution: string;
  institutionName?: string | null;
  year: string;
  department: string;
  foodPreference: string | null;
  qrToken: string;
  teamId: string | null;
  isTeamLeader: boolean;
  team: {
    id: string;
    name: string;
    inviteCode: string;
    leaderId: string;
    members: { id: string; name: string; email: string }[];
  } | null;
  payment: {
    id: string;
    status: string;
    amount: number;
    paymentMode?: string;
    qrTransactionId?: string | null;
  } | null;
}

interface Settings {
  id: string;
  name: string;
  logo: string | null;
  date: string;
  endDate: string | null;
  location: string;
  eventType: string;
  minTeamSize: number;
  maxTeamSize: number;
  paymentEnabled: boolean;
  paymentOpen: boolean;
  paymentMode: string;
  paymentAmount: number | null;
  qrImageUrl: string | null;
  foodEnabled: boolean;
  leaderboardEnabled: boolean;
  boardingPassEnabled: boolean;
  idCardEnabled: boolean;
  certificateEnabled: boolean;
}

function getScanEmoji(code: string): string {
  const c = code.toUpperCase();
  if (c.includes("ENTRY")) return "🚪";
  if (c.includes("FOOD") || c.includes("LUNCH") || c.includes("DINNER")) return "🍽️";
  if (c.includes("KIT") || c.includes("BAG")) return "🎒";
  if (c.includes("CERT")) return "📜";
  if (c.includes("BREAK") || c.includes("TEA") || c.includes("COFFEE")) return "☕";
  return "✅";
}

function formatEventDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" }).toUpperCase();
}

export default function EventDashboardPage() {
  return (
    <Suspense fallback={<LottieLoader />}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const { signOut } = useClerk();

  const [participant, setParticipant] = useState<Participant | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(true);

  // Payment
  const [payLoading, setPayLoading] = useState(false);
  const [payMessage, setPayMessage] = useState<string | null>(null);
  const [qrTxnId, setQrTxnId] = useState("");
  const [qrSubmitting, setQrSubmitting] = useState(false);
  const [qrMessage, setQrMessage] = useState<string | null>(null);

  // Food
  const [selectedFood, setSelectedFood] = useState<"VEG" | "NON_VEG" | null>(null);
  const [foodLoading, setFoodLoading] = useState(false);
  const [foodMessage, setFoodMessage] = useState<string | null>(null);

  // Team
  const [teamName, setTeamName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [teamSuccess, setTeamSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const returnHandled = useRef(false);

  const fetchTicket = useCallback(async (canAccess: boolean) => {
    if (!canAccess || !slug) return;
    try {
      const res = await fetch(`/api/events/${slug}/tickets`);
      if (res.ok) {
        const data = await res.json();
        setTicket(data);
      }
    } catch {
      // ticket not available yet
    }
  }, [slug]);

  const loadData = useCallback(async () => {
    if (!slug) return;
    try {
      const [meRes, settingsRes] = await Promise.all([
        fetch(`/api/events/${slug}/me`),
        fetch(`/api/events/${slug}/settings`),
      ]);

      if (meRes.status === 401 || meRes.status === 404) {
        router.replace(`/events/${slug}/register`);
        return;
      }

      let p: Participant | null = null;
      let s: Settings | null = null;

      if (meRes.ok) {
        const d = await meRes.json();
        p = d.participant;
        setParticipant(p);
      }
      if (settingsRes.ok) {
        s = await settingsRes.json();
        setSettings(s);
      }

      if (p && s) {
        const isPaid = p.payment?.status === "COMPLETED";
        const canAccess = !s.paymentEnabled || isPaid;
        await fetchTicket(canAccess);
      }
    } catch {
      // error loading
    } finally {
      setLoading(false);
    }
  }, [slug, router, fetchTicket]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle return from Cashfree redirect (order_id in URL)
  const verifyPayment = useCallback(async (orderId: string) => {
    setPayLoading(true);
    setPayMessage("Verifying payment...");
    try {
      const res = await fetch(`/api/events/${slug}/payment/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (res.ok) {
        setPayMessage("✅ Payment verified!");
        await loadData();
      } else {
        setPayMessage(data.error || "Payment verification failed.");
      }
    } catch {
      setPayMessage("Could not verify payment. Please refresh.");
    } finally {
      setPayLoading(false);
    }
  }, [slug, loadData]);

  useEffect(() => {
    const orderId = searchParams.get("order_id");
    if (orderId && !returnHandled.current) {
      returnHandled.current = true;
      verifyPayment(orderId);
      router.replace(`/events/${slug}/dashboard`, { scroll: false });
    }
  }, [searchParams, verifyPayment, router, slug]);

  const handlePayPG = async () => {
    setPayLoading(true);
    setPayMessage(null);
    try {
      const res = await fetch(`/api/events/${slug}/payment/create`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setPayMessage(data.error || "Failed to create payment");
        return;
      }
      const cashfree = await load({ mode: (process.env.NEXT_PUBLIC_CASHFREE_MODE as "sandbox" | "production") || "production" });
      if (!cashfree) throw new Error("Cashfree failed to load");
      const result = await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: "_modal",
      });
      if ((result as any)?.error) {
        setPayMessage((result as any).error.message || "Payment cancelled or failed.");
      } else if (!(result as any)?.redirect) {
        await verifyPayment(data.orderId);
      }
    } catch {
      setPayMessage("Payment initiation failed.");
    } finally {
      setPayLoading(false);
    }
  };

  const handleQRSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrTxnId.trim()) return;
    setQrSubmitting(true);
    setQrMessage(null);
    try {
      const res = await fetch(`/api/events/${slug}/payment/qr-submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: qrTxnId }),
      });
      const data = await res.json();
      if (res.ok) {
        setQrMessage("✅ " + (data.message || "Submitted for approval!"));
        setQrTxnId("");
        await loadData();
      } else {
        setQrMessage("❌ " + (data.error || "Submission failed."));
      }
    } catch {
      setQrMessage("❌ Something went wrong.");
    } finally {
      setQrSubmitting(false);
    }
  };

  const handleFoodPreference = async (pref: "VEG" | "NON_VEG") => {
    setFoodLoading(true);
    setFoodMessage(null);
    try {
      const res = await fetch(`/api/events/${slug}/food`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preference: pref }),
      });
      const data = await res.json();
      if (res.ok) {
        setFoodMessage("✅ Preference saved!");
        await loadData();
      } else {
        setFoodMessage("❌ " + (data.error || "Failed to save."));
      }
    } catch {
      setFoodMessage("❌ Something went wrong.");
    } finally {
      setFoodLoading(false);
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    setTeamLoading(true);
    setTeamError(null);
    setTeamSuccess(null);
    try {
      const res = await fetch(`/api/events/${slug}/team/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: teamName }),
      });
      const data = await res.json();
      if (res.ok) { setTeamSuccess("Team created!"); setTeamName(""); await loadData(); }
      else setTeamError(data.error || "Failed to create team");
    } catch {
      setTeamError("Failed to create team.");
    } finally {
      setTeamLoading(false);
    }
  };

  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setTeamLoading(true);
    setTeamError(null);
    setTeamSuccess(null);
    try {
      const res = await fetch(`/api/events/${slug}/team/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode }),
      });
      const data = await res.json();
      if (res.ok) { setTeamSuccess("Joined team!"); setInviteCode(""); await loadData(); }
      else setTeamError(data.error || "Failed to join team");
    } catch {
      setTeamError("Failed to join team.");
    } finally {
      setTeamLoading(false);
    }
  };

  const handleLeaveTeam = async () => {
    if (!confirm("Are you sure you want to leave your team?")) return;
    setTeamLoading(true);
    try {
      await fetch(`/api/events/${slug}/team/leave`, { method: "POST" });
      await loadData();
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

  if (loading) return <LottieLoader />;

  if (!participant || !settings) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <p className="text-neutral-400">Unable to load data. Please try again.</p>
      </main>
    );
  }

  const isPaid = participant.payment?.status === "COMPLETED";
  const canAccessFeatures = !settings.paymentEnabled || isPaid;
  const isTeamEvent = settings.eventType === "TEAM";
  const hasTeam = !!participant.team;
  const teamMemberCount = participant.team?.members?.length ?? 0;
  const isTeamComplete = isTeamEvent ? teamMemberCount >= settings.minTeamSize : true;

  // Boarding pass: accessible when features unlocked AND team complete (for team events)
  const canShowBoardingPass = canAccessFeatures && isTeamComplete;

  const eventDetails = {
    name: settings.name.toUpperCase(),
    tagline: "by JU Mechatronics Club",
    day1: settings.date ? formatEventDate(settings.date) : "",
    day2: settings.endDate ? formatEventDate(settings.endDate) : "",
    time: "10:00 AM onwards",
    venue: settings.location,
    location: settings.location,
    address: "",
    organizer: "JU MTC",
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-8 gap-4">
          <div className="flex items-center gap-3">
            {settings.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.logo} alt={settings.name} className="w-10 h-10 object-contain rounded-lg" />
            )}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Hey, <span className="text-cyan-400">{participant.name.split(" ")[0]}</span> 👋
              </h1>
              <p className="text-neutral-500 text-sm mt-0.5">{settings.name} Dashboard</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ redirectUrl: `/events/${slug}` })}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition-all text-xs sm:text-sm font-medium flex-shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

        {/* Status Cards */}
        <div className={`grid gap-2 sm:gap-4 mb-8 ${isTeamEvent ? "grid-cols-3" : "grid-cols-2"}`}>
          <StatusCard
            icon={<CreditCard className="w-5 h-5" />}
            label="Payment"
            value={
              !settings.paymentEnabled
                ? "Free Event"
                : isPaid
                ? "Completed ✅"
                : participant.payment?.status === "PENDING"
                ? "Pending ⏳"
                : "Unpaid"
            }
            color={
              !settings.paymentEnabled || isPaid ? "cyan" : participant.payment?.status === "PENDING" ? "yellow" : "neutral"
            }
          />
          {isTeamEvent && (
            <StatusCard
              icon={<Users className="w-5 h-5" />}
              label="Team"
              value={hasTeam ? `${participant.team!.name} (${teamMemberCount}/${settings.maxTeamSize})` : "Not joined"}
              color={hasTeam && isTeamComplete ? "cyan" : hasTeam ? "yellow" : "neutral"}
            />
          )}
          <StatusCard
            icon={<Ticket className="w-5 h-5" />}
            label="Boarding Pass"
            value={ticket && canShowBoardingPass ? "Ready ✅" : canAccessFeatures && !isTeamComplete ? "Team incomplete" : "Not unlocked"}
            color={ticket && canShowBoardingPass ? "cyan" : "neutral"}
          />
        </div>

        {/* Leaderboard quick link */}
        {settings.leaderboardEnabled && hasTeam && (
          <button
            onClick={() => router.push(`/events/${slug}/leaderboard`)}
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
                <p className="text-xs text-neutral-400">View rankings, goals &amp; your team&apos;s progress</p>
              </div>
            </div>
            <span className="text-neutral-500 group-hover:text-amber-400 transition-colors text-lg">→</span>
          </button>
        )}

        {/* Mobile: quick scroll to boarding pass */}
        {canShowBoardingPass && ticket && settings.boardingPassEnabled && (
          <button
            onClick={() => document.getElementById("boarding-pass-section")?.scrollIntoView({ behavior: "smooth" })}
            className="sm:hidden w-full mb-6 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20"
          >
            <Ticket className="w-5 h-5" />
            View Your Boarding Pass
          </button>
        )}

        <div className="space-y-6">

          {/* Step 1: Payment */}
          {settings.paymentEnabled && !isPaid && (
            <Section title="Step 1 — Complete Payment" icon={<CreditCard className="w-5 h-5 text-cyan-400" />}>
              <p className="text-neutral-400 text-sm mb-4">
                Pay the registration fee to unlock all event features.
              </p>

              {!settings.paymentOpen ? (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-start gap-3">
                  <span className="text-xl leading-none">🚫</span>
                  <div>
                    <p className="font-semibold mb-1">Payments Closed</p>
                    <p className="text-red-400/80">Payments are no longer being accepted. Contact the organizers if you think this is a mistake.</p>
                  </div>
                </div>
              ) : settings.paymentMode === "QR" ? (
                <div>
                  <div className="mb-4 p-3 rounded-xl text-sm bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-start gap-2">
                    <QrCode className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      Pay via UPI QR below and enter your <strong>UTR / Transaction ID</strong> to complete registration.
                    </span>
                  </div>

                  {settings.qrImageUrl && (
                    <div className="flex flex-col items-center mb-5 gap-3">
                      <div className="p-3 bg-white rounded-2xl shadow-lg shadow-cyan-500/10 inline-block w-full max-w-[280px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={settings.qrImageUrl} alt="UPI Payment QR Code" className="w-full aspect-square object-contain" />
                      </div>
                    </div>
                  )}

                  {participant.payment?.status === "PENDING" && participant.payment?.qrTransactionId ? (
                    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm">
                      <p className="font-semibold mb-1">⏳ Awaiting Approval</p>
                      <p>
                        Your transaction ID{" "}
                        <code className="font-mono bg-blue-500/10 px-1.5 py-0.5 rounded text-blue-200">
                          {participant.payment.qrTransactionId}
                        </code>{" "}
                        is pending admin verification.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleQRSubmit} className="space-y-3">
                      {qrMessage && (
                        <div className={`p-3 rounded-xl text-sm ${qrMessage.startsWith("✅") ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                          {qrMessage}
                        </div>
                      )}
                      <div>
                        <label className="text-neutral-400 text-xs block mb-1">UPI Transaction ID / UTR Number</label>
                        <input
                          type="text"
                          placeholder="e.g. 318202341234 or T2503031234XYZ"
                          value={qrTxnId}
                          onChange={(e) => setQrTxnId(e.target.value.trim())}
                          required
                          minLength={6}
                          className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/[0.08] rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 text-sm font-mono"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={qrSubmitting || qrTxnId.length < 6}
                        className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        {qrSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><QrCode className="w-4 h-4" /> Submit Transaction ID</>}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                // PG mode
                <div>
                  {payMessage && (
                    <div className={`mb-4 p-3 rounded-xl text-sm ${
                      payMessage.startsWith("✅")
                        ? "bg-green-500/10 border border-green-500/20 text-green-400"
                        : payMessage === "Verifying payment..."
                        ? "bg-blue-500/10 border border-blue-500/20 text-blue-400"
                        : "bg-yellow-500/10 border border-yellow-500/20 text-yellow-400"
                    }`}>
                      {payMessage}
                    </div>
                  )}
                  <button
                    onClick={handlePayPG}
                    disabled={payLoading}
                    className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {payLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CreditCard className="w-4 h-4" /> Pay ₹{settings.paymentAmount}</>}
                  </button>
                </div>
              )}
            </Section>
          )}

          {/* Step 2: Team */}
          {isTeamEvent && canAccessFeatures && (
            <Section
              title={settings.paymentEnabled ? "Step 2 — Team" : "Team"}
              icon={<Users className="w-5 h-5 text-cyan-400" />}
            >
              {teamError && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{teamError}</div>
              )}
              {teamSuccess && (
                <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm">{teamSuccess}</div>
              )}

              {hasTeam ? (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-lg font-bold text-white">{participant.team!.name}</h3>
                    {participant.team!.leaderId === participant.id && (
                      <span className="flex items-center gap-1 text-yellow-400 text-xs bg-yellow-400/10 px-2 py-0.5 rounded-full">
                        <Crown className="w-3 h-3" /> Leader
                      </span>
                    )}
                    <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${isTeamComplete ? "bg-green-500/10 text-green-400" : "bg-amber-500/10 text-amber-400"}`}>
                      {teamMemberCount}/{settings.maxTeamSize} members
                    </span>
                  </div>

                  {!isTeamComplete && (
                    <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
                      ⚠️ Your boarding pass unlocks when you reach {settings.minTeamSize} members. Current: {teamMemberCount}/{settings.minTeamSize}
                    </div>
                  )}

                  {/* Invite code */}
                  <div className="flex items-center gap-2 mb-4 p-3 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                    <span className="text-neutral-400 text-sm">Invite Code:</span>
                    <code className="text-cyan-400 font-mono font-bold text-lg tracking-wider">
                      {participant.team!.inviteCode}
                    </code>
                    <button onClick={copyInviteCode} className="ml-auto text-neutral-500 hover:text-cyan-400 transition-colors">
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Members */}
                  <div className="space-y-2 mb-4">
                    {participant.team!.members.map((m) => (
                      <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02]">
                        <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 text-sm font-bold">
                          {m.name[0]}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">
                            {m.name}
                            {participant.team!.leaderId === m.id && <Crown className="w-3 h-3 text-yellow-400 inline ml-1" />}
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
                    <DoorOpen className="w-4 h-4" /> Leave Team
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-6">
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

          {/* Food Preference */}
          {settings.foodEnabled && canAccessFeatures && (
            <Section title="Food Preference" icon={<UtensilsCrossed className="w-5 h-5 text-cyan-400" />}>
              {participant.foodPreference ? (
                <div>
                  <p className="text-neutral-400 text-sm mb-4">Your food preference has been submitted.</p>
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
                <div>
                  <p className="text-neutral-400 text-sm mb-1">Select your meal preference for the event.</p>
                  <p className="text-amber-400/80 text-xs mb-4">⚠️ This cannot be changed once submitted.</p>

                  {foodMessage && (
                    <div className={`mb-4 p-3 rounded-xl text-sm ${foodMessage.startsWith("✅") ? "bg-green-500/10 border border-green-500/20 text-green-400" : "bg-red-500/10 border border-red-500/20 text-red-400"}`}>
                      {foodMessage}
                    </div>
                  )}

                  <div className="flex gap-3 mb-4">
                    <button
                      type="button"
                      onClick={() => setSelectedFood("VEG")}
                      disabled={foodLoading}
                      className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2 ${selectedFood === "VEG" ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30" : "border-white/[0.08] bg-white/[0.03] text-neutral-400 hover:border-white/20"}`}
                    >
                      🟢 Veg
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFood("NON_VEG")}
                      disabled={foodLoading}
                      className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2 ${selectedFood === "NON_VEG" ? "border-red-500 bg-red-500/10 text-red-400 ring-1 ring-red-500/30" : "border-white/[0.08] bg-white/[0.03] text-neutral-400 hover:border-white/20"}`}
                    >
                      🔴 Non-Veg
                    </button>
                  </div>

                  <button
                    onClick={() => selectedFood && handleFoodPreference(selectedFood)}
                    disabled={!selectedFood || foodLoading}
                    className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {foodLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><UtensilsCrossed className="w-4 h-4" /> Submit Preference</>}
                  </button>
                </div>
              )}
            </Section>
          )}

          {/* Boarding Pass */}
          {settings.boardingPassEnabled && canAccessFeatures && (
            <div id="boarding-pass-section">
              <Section title="Your Boarding Pass" icon={<Ticket className="w-5 h-5 text-cyan-400" />}>
                <p className="text-neutral-400 text-sm mb-4">
                  Show this pass at the event entrance.
                </p>

                {!canShowBoardingPass ? (
                  // Team incomplete — show message (BoardingPass component handles the blur internally)
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm flex items-start gap-3">
                    <Users className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Complete Your Team First</p>
                      <p>You need {settings.minTeamSize} members in your team to unlock your boarding pass. Current: {teamMemberCount}/{settings.minTeamSize}</p>
                    </div>
                  </div>
                ) : ticket ? (
                  <>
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
                      teamMemberCount={teamMemberCount}
                      minTeamSize={isTeamEvent ? settings.minTeamSize : 1}
                      eventDetails={eventDetails}
                    />

                    {/* Scan Status Grid */}
                    {ticket.scanStatus.length > 0 && (
                      <div className="border-t border-white/[0.06] pt-4 mt-6">
                        <h4 className="text-white font-semibold text-sm mb-3">Check-in Status</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {ticket.scanStatus.map((s) => (
                            <div
                              key={s.actionId}
                              className={`p-3 rounded-xl border text-left ${s.scanned ? "bg-green-500/5 border-green-500/20" : "bg-white/[0.02] border-white/[0.06]"}`}
                            >
                              <div className="text-lg mb-1">{getScanEmoji(s.code)}</div>
                              <p className="text-white text-xs font-medium">{s.label}</p>
                              <p className={`text-xs mt-1 ${s.scanned ? "text-green-400" : "text-neutral-500"}`}>
                                {s.scanned ? "✅ Done" : "Pending"}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                  </div>
                )}
              </Section>
            </div>
          )}

          {/* Leaderboard link (non-team events or fallback) */}
          {settings.leaderboardEnabled && !hasTeam && (
            <Section title="Leaderboard" icon={<Trophy className="w-5 h-5 text-cyan-400" />}>
              <div className="flex items-center justify-between">
                <p className="text-sm text-neutral-400">See rankings and standings</p>
                <Link
                  href={`/events/${slug}/leaderboard`}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-xl text-sm font-semibold transition-colors"
                >
                  View Rankings
                </Link>
              </div>
            </Section>
          )}

        </div>
      </div>
    </main>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
      <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
        {icon} {title}
      </h2>
      {children}
    </div>
  );
}

function StatusCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: "cyan" | "yellow" | "neutral" }) {
  const colors = {
    cyan: "border-cyan-500/20 text-cyan-400",
    yellow: "border-yellow-500/20 text-yellow-400",
    neutral: "border-white/[0.06] text-neutral-500",
  };
  return (
    <div className={`bg-white/[0.02] border rounded-xl p-4 ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-1 opacity-70">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wider truncate">{label}</span>
      </div>
      <p className="text-white font-semibold text-sm leading-tight">{value}</p>
    </div>
  );
}
