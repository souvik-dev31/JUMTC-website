// src/components/UpcomingEvents.tsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle,
  Loader2,
  X,
  Eye,
} from "lucide-react";

export type EventItem = {
  id: string;
  title: string;
  slug?: string;
  description: string;
  date: string;       // display date string
  rawDate?: string;    // ISO string for countdown
  time?: string;
  location?: string;
  seats?: string;
  poster?: string;     // poster image URL
  status?:
  | "Registration Open"
  | "Coming Soon"
  | "Few Spots Left"
  | "Expired"
  | "Upcoming";
  href?: string;
};

// ── Countdown Timer ──────────────────────────────────────────────────
function CountdownTimer({ targetDate }: { targetDate: string }) {
  const calculate = useCallback(() => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }, [targetDate]);

  // Start as null to avoid hydration mismatch (Date.now() differs server vs client)
  const [time, setTime] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    setTime(calculate());
    const id = setInterval(() => setTime(calculate()), 1000);
    return () => clearInterval(id);
  }, [calculate]);

  const blocks = [
    { label: "Days", value: time?.days ?? 0 },
    { label: "Hours", value: time?.hours ?? 0 },
    { label: "Min", value: time?.minutes ?? 0 },
    { label: "Sec", value: time?.seconds ?? 0 },
  ];

  // Show placeholder skeleton while hydrating
  if (time === null) {
    return (
      <div className="flex gap-3">
        {["Days", "Hours", "Min", "Sec"].map((label) => (
          <div
            key={label}
            className="flex flex-col items-center justify-center w-16 h-[72px] rounded-xl bg-neutral-900/80 border border-neutral-800"
          >
            <span className="text-2xl font-extrabold text-white tabular-nums leading-none">
              --
            </span>
            <span className="text-[10px] uppercase tracking-wider text-neutral-500 mt-1">
              {label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  const isOver =
    time.days === 0 &&
    time.hours === 0 &&
    time.minutes === 0 &&
    time.seconds === 0;

  if (isOver) {
    return (
      <p className="text-neutral-500 text-sm font-medium">
        Event has started or ended.
      </p>
    );
  }

  return (
    <div className="flex gap-3">
      {blocks.map((b) => (
        <div
          key={b.label}
          className="flex flex-col items-center justify-center w-16 h-[72px] rounded-xl bg-neutral-900/80 border border-neutral-800"
        >
          <span className="text-2xl font-extrabold text-white tabular-nums leading-none">
            {String(b.value).padStart(2, "0")}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-neutral-500 mt-1">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Live Viewer Count ────────────────────────────────────────────────
function LiveViewerCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    // Initial random count between 30 and 50
    const base = Math.floor(Math.random() * 21) + 30;
    setCount(base);

    // Fluctuate ±1 every 3–5 seconds for a realistic feel
    const id = setInterval(() => {
      setCount((prev) => {
        if (prev === null) return base;
        const delta = Math.random() < 0.5 ? -1 : 1;
        // Keep within 30–55 range
        return Math.max(30, Math.min(55, prev + delta));
      });
    }, 3000 + Math.random() * 2000);

    return () => clearInterval(id);
  }, []);

  if (count === null) return null;

  return (
    <div className="flex items-center gap-2 text-sm text-neutral-400">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
      </span>
      <Eye className="w-3.5 h-3.5 text-emerald-400" />
      <span>
        <span className="font-semibold text-emerald-400">{count}</span> people
        viewing this event
      </span>
    </div>
  );
}

// ── Interest Modal ───────────────────────────────────────────────────
function InterestedModal({
  eventId,
  onClose,
}: {
  eventId: string;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/events/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, eventId }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-2xl p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-4">
            <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              You&apos;re on the list!
            </h3>
            <p className="text-neutral-400 text-sm">
              We&apos;ll notify you when more details are available.
            </p>
            <button
              onClick={onClose}
              className="mt-6 px-6 py-2.5 rounded-xl bg-neutral-800 text-white font-semibold hover:bg-neutral-700 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  I&apos;m Interested
                </h3>
                <p className="text-neutral-500 text-xs">
                  Get notified about this event
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="interest-email"
                  className="block text-sm font-medium text-neutral-400 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="interest-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-700 text-white placeholder:text-neutral-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-colors"
                />
              </div>

              {error && (
                <p className="text-red-400 text-sm">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-bold hover:from-cyan-600 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Submitting…
                  </>
                ) : (
                  "Notify Me"
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────
export default function UpcomingEvents({ items }: { items?: EventItem[] }) {
  const events = items ?? [];
  const [modalEventId, setModalEventId] = useState<string | null>(null);

  if (events.length === 0) return null;

  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-8">
        <h2 className="text-2xl md:text-3xl font-extrabold text-white">
          Upcoming Events
        </h2>
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500" />
        </span>
      </div>

      <div className="space-y-8">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="group relative bg-neutral-900/40 border border-neutral-800 hover:border-cyan-500/40 rounded-2xl overflow-hidden transition-all duration-300"
          >
            <div className="flex flex-col lg:flex-row">
              {/* ── LEFT: Poster ─────────────────────────────── */}
              <Link
                href={ev.slug ? `/events/${ev.slug}` : "/events"}
                className="relative lg:w-[420px] shrink-0 aspect-[3/4] lg:aspect-auto overflow-hidden"
              >
                {ev.poster ? (
                  <Image
                    src={ev.poster}
                    alt={ev.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-cyan-500/10 via-neutral-900 to-purple-500/10 flex items-center justify-center">
                    <Calendar className="w-20 h-20 text-neutral-700" />
                  </div>
                )}
                {/* gradient overlay for blending */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0d0d0d]/80 hidden lg:block" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-transparent lg:hidden" />
              </Link>

              {/* ── RIGHT: Details ───────────────────────────── */}
              <div className="flex-1 flex flex-col justify-between p-6 lg:p-8">
                {/* Top section: Name, Date, Location */}
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    {ev.status && (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${ev.status === "Expired"
                          ? "text-neutral-500 border-neutral-700 bg-neutral-800/50"
                          : ev.status === "Registration Open"
                            ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                            : "text-cyan-400 border-cyan-500/30 bg-cyan-500/10"
                          }`}
                      >
                        {ev.status}
                      </span>
                    )}
                  </div>

                  <Link
                    href={ev.slug ? `/events/${ev.slug}` : "/events"}
                    className="group/title"
                  >
                    <h3 className="text-2xl lg:text-3xl font-bold text-white mb-3 group-hover/title:text-cyan-400 transition-colors">
                      {ev.title}
                    </h3>
                  </Link>

                  {/* Meta row */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-400 mb-5">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-cyan-500" />
                      {ev.date}
                    </span>
                    {ev.time && (
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-cyan-500" />
                        {ev.time}
                      </span>
                    )}
                    {ev.location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-cyan-500" />
                        {ev.location}
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-neutral-400 leading-relaxed text-sm lg:text-base mb-6 line-clamp-3">
                    {ev.description}
                  </p>
                </div>

                {/* Bottom section: Countdown + Interested */}
                <div className="space-y-5">
                  {/* Countdown */}
                  {ev.rawDate && ev.status !== "Expired" && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-neutral-500 font-semibold mb-2">
                        Starts In
                      </p>
                      <CountdownTimer targetDate={ev.rawDate} />
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-3">
                    {/* Register Now - primary CTA when registration is open */}
                    {ev.status !== "Expired" && ev.href && (
                      <Link
                        href={ev.href}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-bold text-sm hover:from-cyan-600 hover:to-cyan-700 transition-all shadow-lg shadow-cyan-500/20"
                      >
                        Register Now
                      </Link>
                    )}

                    {/* View Details - always show for non-expired events */}
                    {ev.status !== "Expired" && (
                      <Link
                        href={
                          ev.slug
                            ? `/events/${ev.slug}`
                            : "/events"
                        }
                        className="px-6 py-3 rounded-xl border border-neutral-700 text-neutral-400 font-semibold text-sm hover:border-neutral-500 hover:text-white transition-colors"
                      >
                        View Details
                      </Link>
                    )}

                    {/* I'm Interested - secondary option when no registration link */}
                    {ev.status !== "Expired" && !ev.href && (
                      <button
                        onClick={() => setModalEventId(ev.id)}
                        className="px-6 py-3 rounded-xl border border-cyan-500/30 text-cyan-400 font-bold text-sm hover:bg-cyan-500/10 transition-colors flex items-center gap-2"
                      >
                        <Sparkles className="w-4 h-4" />
                        I&apos;m Interested
                      </button>
                    )}
                  </div>

                  {/* Live viewer count */}
                  {ev.status !== "Expired" && <LiveViewerCount />}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interest Modal */}
      {modalEventId && (
        <InterestedModal
          eventId={modalEventId}
          onClose={() => setModalEventId(null)}
        />
      )}
    </section>
  );
}