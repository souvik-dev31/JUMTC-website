"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  ScanLine,
  CheckCircle2,
  XCircle,
  Camera,
  AlertTriangle,
  CameraOff,
  ArrowLeft,
  ChevronRight,
} from "lucide-react";
import { getEventsWithPipeline } from "./actions";

interface EventWithActions {
  id: string;
  title: string;
  slug: string;
  scanActions: { id: string; code: string; label: string; sortOrder: number }[];
}

interface ScanResult {
  valid: boolean;
  message?: string;
  error?: string;
  actionCode?: string;
  actionLabel?: string;
  isDuplicate?: boolean;
  participant?: {
    name: string;
    email: string;
    phone: string;
    institution: string;
    department: string;
    year: string | number;
    team?: { name: string } | null;
  };
  scannedAt?: string;
}

type Step = "select-event" | "select-action" | "scan";

export default function UnifiedScannerPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [step, setStep] = useState<Step>("select-event");
  const [events, setEvents] = useState<EventWithActions[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  const [selectedEvent, setSelectedEvent] = useState<EventWithActions | null>(null);
  const [selectedAction, setSelectedAction] = useState<{ code: string; label: string } | null>(null);

  const [manualToken, setManualToken] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [scanCount, setScanCount] = useState(0);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<any>(null);
  const lastScannedRef = useRef<string>("");
  const scanningRef = useRef(false);
  const scannerContainerId = "unified-qr-scanner";

  useEffect(() => {
    scanningRef.current = scanning;
  }, [scanning]);

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/admin/login");
        return;
      }
      setAuthChecked(true);
    };
    checkAuth();
  }, [router]);

  useEffect(() => {
    if (authChecked) {
      getEventsWithPipeline().then((data) => {
        setEvents(data);
        setEventsLoading(false);
      });
    }
  }, [authChecked]);

  const performScan = useCallback(async (token: string) => {
    if (!selectedEvent || !selectedAction) return;
    if (scanningRef.current) return;
    if (token === lastScannedRef.current) return;

    lastScannedRef.current = token;
    setScanning(true);

    try {
      const res = await fetch(`/api/events/${selectedEvent.slug}/admin/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrToken: token, actionCode: selectedAction.code }),
      });
      const data = await res.json();
      setResult(data);
      setScanCount((c) => c + 1);
    } catch {
      setResult({ valid: false, error: "Network error. Please try again." });
    } finally {
      setScanning(false);
    }
  }, [selectedEvent, selectedAction]);

  const startCamera = useCallback(async () => {
    if (typeof window === "undefined") return;
    setCameraError(null);

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(scannerContainerId);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText: string) => {
          if (!scanningRef.current && decodedText !== lastScannedRef.current) {
            performScan(decodedText.trim());
          }
        },
        () => {}
      );
      setCameraActive(true);
    } catch (err: any) {
      const msg =
        err?.message?.includes("NotAllowedError")
          ? "Camera access denied. Please allow camera access."
          : err?.message?.includes("NotFoundError")
            ? "No camera found on this device."
            : "Failed to start camera: " + (err?.message || "Unknown error");
      setCameraError(msg);
      setCameraActive(false);
    }
  }, [performScan]);

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch {}
    }
    setCameraActive(false);
  }, []);

  // Start camera when entering scan step
  useEffect(() => {
    if (step === "scan" && selectedAction) {
      setTimeout(() => startCamera(), 300);
    }
    return () => {
      if (step !== "scan") stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, selectedAction]);

  if (!authChecked || eventsLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin" className="p-2 hover:bg-neutral-800 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-neutral-400" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Event Scanner</h1>
            {selectedEvent && (
              <p className="text-sm text-neutral-400">{selectedEvent.title}</p>
            )}
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6 text-sm text-neutral-500">
          <button
            onClick={() => {
              setStep("select-event");
              setSelectedEvent(null);
              setSelectedAction(null);
              setResult(null);
              stopCamera();
            }}
            className={`hover:text-white transition-colors ${step === "select-event" ? "text-cyan-400" : ""}`}
          >
            Select Event
          </button>
          {selectedEvent && (
            <>
              <ChevronRight className="w-4 h-4" />
              <button
                onClick={() => {
                  setStep("select-action");
                  setSelectedAction(null);
                  setResult(null);
                  stopCamera();
                }}
                className={`hover:text-white transition-colors ${step === "select-action" ? "text-cyan-400" : ""}`}
              >
                Select Action
              </button>
            </>
          )}
          {selectedAction && (
            <>
              <ChevronRight className="w-4 h-4" />
              <span className={step === "scan" ? "text-cyan-400" : ""}>Scanner</span>
            </>
          )}
        </div>

        {/* Step 1: Select Event */}
        {step === "select-event" && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Choose an Event</h2>
            {events.length === 0 ? (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-8 text-center text-neutral-500">
                No events with scan actions found.
              </div>
            ) : (
              <div className="space-y-3">
                {events.map((ev) => (
                  <button
                    key={ev.id}
                    onClick={() => {
                      setSelectedEvent(ev);
                      setStep("select-action");
                    }}
                    className="w-full flex items-center justify-between p-4 bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 rounded-xl transition-colors text-left"
                  >
                    <div>
                      <p className="font-semibold">{ev.title}</p>
                      <p className="text-sm text-neutral-400">{ev.scanActions.length} scan actions</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-neutral-500" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Action */}
        {step === "select-action" && selectedEvent && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Choose a Scan Action</h2>
            {selectedEvent.scanActions.length === 0 ? (
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-8 text-center text-neutral-500">
                No scan actions configured for this event.
                <br />
                <Link href={`/admin/events/${selectedEvent.slug}`} className="text-cyan-400 hover:text-cyan-300 mt-2 inline-block">
                  Configure scan actions
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {selectedEvent.scanActions.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => {
                      setSelectedAction({ code: action.code, label: action.label });
                      setResult(null);
                      lastScannedRef.current = "";
                      setStep("scan");
                    }}
                    className="p-4 bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 rounded-xl transition-colors text-left"
                  >
                    <p className="font-semibold">{action.label}</p>
                    <p className="text-xs text-neutral-500 font-mono mt-1">{action.code}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Scanner */}
        {step === "scan" && selectedEvent && selectedAction && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold">{selectedAction.label}</h2>
                <p className="text-sm text-neutral-400">Scans today: {scanCount}</p>
              </div>
              <button
                onClick={() => {
                  setStep("select-action");
                  setSelectedAction(null);
                  setResult(null);
                  lastScannedRef.current = "";
                  stopCamera();
                }}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm transition-colors"
              >
                Change Action
              </button>
            </div>

            {/* Camera Area */}
            <div className="mb-6">
              <div
                id={scannerContainerId}
                className={`w-full rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800 ${cameraActive ? "min-h-[300px]" : "h-48 flex items-center justify-center"}`}
              >
                {!cameraActive && !cameraError && (
                  <div className="text-center">
                    <Camera className="w-10 h-10 text-neutral-500 mx-auto mb-2" />
                    <p className="text-neutral-500 text-sm">Starting camera...</p>
                  </div>
                )}
                {!cameraActive && cameraError && (
                  <div className="text-center p-4">
                    <CameraOff className="w-10 h-10 text-red-400 mx-auto mb-2" />
                    <p className="text-red-400 text-sm">{cameraError}</p>
                    <button onClick={startCamera} className="mt-3 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm">
                      Retry
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Manual input */}
            <div className="mb-6">
              <p className="text-xs text-neutral-500 mb-2">Or enter token manually:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Paste QR token..."
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && manualToken.trim()) {
                      performScan(manualToken.trim());
                      setManualToken("");
                    }
                  }}
                  className="flex-1 px-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-sm focus:outline-none focus:border-cyan-500 font-mono"
                />
                <button
                  onClick={() => { if (manualToken.trim()) { performScan(manualToken.trim()); setManualToken(""); } }}
                  disabled={scanning || !manualToken.trim()}
                  className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-neutral-700 rounded-xl text-sm transition-colors"
                >
                  {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Result */}
            {result && (
              <div className={`rounded-xl p-5 border ${
                result.valid
                  ? "bg-green-500/10 border-green-500/30"
                  : result.isDuplicate
                    ? "bg-yellow-500/10 border-yellow-500/30"
                    : "bg-red-500/10 border-red-500/30"
              }`}>
                <div className="flex items-center gap-3 mb-3">
                  {result.valid ? (
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                  ) : result.isDuplicate ? (
                    <AlertTriangle className="w-6 h-6 text-yellow-400" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-400" />
                  )}
                  <p className={`font-semibold ${
                    result.valid ? "text-green-400" : result.isDuplicate ? "text-yellow-400" : "text-red-400"
                  }`}>
                    {result.valid ? result.message : result.error}
                  </p>
                </div>

                {result.participant && (
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-white">{result.participant.name}</p>
                    <p className="text-neutral-400">{result.participant.email}</p>
                    <p className="text-neutral-500">{result.participant.institution} &bull; Year {result.participant.year} &bull; {result.participant.department}</p>
                    {result.participant.team && (
                      <p className="text-cyan-400">Team: {result.participant.team.name}</p>
                    )}
                  </div>
                )}

                <button
                  onClick={() => {
                    setResult(null);
                    lastScannedRef.current = "";
                    setManualToken("");
                    if (!cameraActive) startCamera();
                  }}
                  className="mt-4 w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors"
                >
                  Scan Another
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
