"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useUser, SignedIn, SignedOut, RedirectToSignIn } from "@clerk/nextjs";
import {
  User,
  Phone,
  Building2,
  GraduationCap,
  BookOpen,
  Loader2,
  ArrowLeft,
  XCircle,
} from "lucide-react";
import LottieLoader from "@/components/LottieLoader";

const departments = [
  "Mechanical Engineering",
  "Electrical Engineering",
  "Electronics & Telecommunication",
  "Computer Science & Engineering",
  "Information Technology",
  "Instrumentation & Electronics",
  "Chemical Engineering",
  "Civil Engineering",
  "Architecture",
  "Metallurgical & Material Engineering",
  "Production Engineering",
  "Power Engineering",
  "Food Technology",
  "Pharmacy",
  "Physics",
  "Chemistry",
  "Mathematics",
  "Other",
];

const years = [1, 2, 3, 4, 5];

function RegisterForm() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;

  const { user, isLoaded } = useUser();
  const [loading, setLoading] = useState(false);
  const [checkingRegistration, setCheckingRegistration] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState<"JADAVPUR_UNIVERSITY" | "OTHER">("JADAVPUR_UNIVERSITY");
  const [institutionName, setInstitutionName] = useState("");
  const [year, setYear] = useState("");
  const [department, setDepartment] = useState("");

  useEffect(() => {
    if (isLoaded && user) {
      setName(user.fullName || "");
    }
  }, [isLoaded, user]);

  // Check event settings
  useEffect(() => {
    if (!slug) return;
    fetch(`/api/events/${slug}/settings`)
      .then((r) => r.json())
      .then((d) => {
        setRegistrationOpen(d.registrationOpen ?? true);
        setSettingsLoaded(true);
      })
      .catch(() => { setRegistrationOpen(true); setSettingsLoaded(true); });
  }, [slug]);

  // Check if already registered
  useEffect(() => {
    if (!isLoaded || !slug) return;
    const check = async () => {
      try {
        const res = await fetch(`/api/events/${slug}/me`);
        if (res.ok) {
          router.replace(`/events/${slug}/dashboard`);
          return;
        }
      } catch {
        // Not registered yet
      }
      setCheckingRegistration(false);
    };
    check();
  }, [isLoaded, router, slug]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/events/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          institution,
          institutionName: institution === "OTHER" ? institutionName : undefined,
          year,
          department,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setLoading(false);
        return;
      }

      router.push(`/events/${slug}/dashboard`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || checkingRegistration || !settingsLoaded) {
    return <LottieLoader text="Loading..." size="md" />;
  }

  if (!registrationOpen) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]" />
        <div className="w-full max-w-lg relative z-10">
          <Link href={`/events/${slug}`} className="inline-flex items-center text-neutral-500 hover:text-cyan-400 transition-colors mb-6 group text-sm">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Event
          </Link>
          <div className="bg-white/[0.03] border border-red-500/20 rounded-2xl p-8 backdrop-blur-sm text-center">
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-3">Registration is Closed</h1>
            <p className="text-neutral-400 text-sm">Registrations for this event are currently closed.</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-600/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-lg relative z-10">
        <Link
          href={`/events/${slug}`}
          className="inline-flex items-center text-neutral-500 hover:text-cyan-400 transition-colors mb-6 group text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Event
        </Link>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 sm:p-8 backdrop-blur-sm">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Complete your <span className="text-cyan-400">registration</span>
            </h1>
            <p className="text-neutral-500 text-sm mt-2">
              Signed in as <span className="text-white">{user?.primaryEmailAddress?.emailAddress}</span>
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center">{error}</div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm"
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="tel"
                placeholder="Phone Number (10 digits)"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                required
                className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm"
              />
            </div>

            <div>
              <label className="text-neutral-400 text-xs font-medium mb-2 block">Institution</label>
              <div className="flex gap-3">
                {(["JADAVPUR_UNIVERSITY", "OTHER"] as const).map((inst) => (
                  <button
                    key={inst}
                    type="button"
                    onClick={() => setInstitution(inst)}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium border transition-all ${
                      institution === inst
                        ? "border-cyan-500 bg-cyan-500/10 text-cyan-400"
                        : "border-white/[0.08] bg-white/[0.03] text-neutral-400 hover:border-white/20"
                    }`}
                  >
                    {inst === "JADAVPUR_UNIVERSITY" ? "Jadavpur University" : "Other"}
                  </button>
                ))}
              </div>
            </div>

            {institution === "OTHER" && (
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  placeholder="Institution Name"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm appearance-none cursor-pointer [&>option]:bg-[#1a1a1a] [&>option]:text-white"
                >
                  <option value="" disabled>Year</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}{y === 1 ? "st" : y === 2 ? "nd" : y === 3 ? "rd" : "th"} Year
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/[0.08] rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all text-sm appearance-none cursor-pointer [&>option]:bg-[#1a1a1a] [&>option]:text-white"
                >
                  <option value="" disabled>Department</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Registration"}
            </button>

            <p className="text-center text-neutral-500 text-sm mt-4">
              Already registered?{" "}
              <Link href={`/events/${slug}/dashboard`} className="text-cyan-400 hover:text-cyan-300 transition-colors">
                Go to Dashboard
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function EventRegisterPage() {
  const params = useParams();
  const slug = params?.slug as string;

  return (
    <>
      <SignedIn>
        <RegisterForm />
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn redirectUrl={`/events/${slug}/register`} />
      </SignedOut>
    </>
  );
}
