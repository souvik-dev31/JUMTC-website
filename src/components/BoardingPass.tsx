"use client";

import React, { useRef, useCallback, useState } from "react";
import { Download, MapPin, Calendar, Clock, User, Plane, Loader2, Users, UserPlus } from "lucide-react";

interface EventDetails {
  name: string;
  tagline: string;
  day1: string;
  day2: string;
  time: string;
  venue: string;
  location: string;
  address: string;
  organizer: string;
}

interface BoardingPassProps {
  participant: {
    name: string;
    email: string;
    institution: string;
    department: string;
  };
  qrImage: string;
  qrToken: string;
  team?: {
    name: string;
  } | null;
  teamMemberCount?: number;
  minTeamSize?: number;
  eventDetails?: Partial<EventDetails>;
}

// Default event details (Statera 2.0 — preserved as fallback)
const DEFAULT_DETAILS: EventDetails = {
  name: "STATERA 2.0",
  tagline: "Balance Innovation & Excellence",
  day1: "THU, 26 MAR",
  day2: "FRI, 27 MAR",
  time: "10:00 AM onwards",
  venue: "Tequip 402",
  location: "Jadavpur University",
  address: "188, Raja S.C. Mallick Rd, Kolkata",
  organizer: "JU MTC",
};

export default function BoardingPass({
  participant,
  qrImage,
  qrToken,
  team,
  teamMemberCount = 0,
  minTeamSize,
  eventDetails,
}: BoardingPassProps) {
  const boardingPassRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const details: EventDetails = { ...DEFAULT_DETAILS, ...eventDetails };
  const minSize = minTeamSize ?? 4;
  const isTeamComplete = teamMemberCount >= minSize;

  const handleDownload = useCallback(async () => {
    if (isDownloading) return;

    setIsDownloading(true);
    setDownloadSuccess(false);
    
    try {
      // Since html2canvas doesn't support modern CSS colors (oklab, lab, etc.),
      // we'll create a canvas-based boarding pass image manually
      
      const canvas = document.createElement('canvas');
      const scale = 2; // For high resolution
      const width = 400;
      const height = 600;
      canvas.width = width * scale;
      canvas.height = height * scale;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get canvas context');
      
      ctx.scale(scale, scale);
      
      // Colors - darker background for better contrast with header
      const bgDark = '#070b12';
      const bgMid = '#0a1018';
      const cyan500 = '#06b6d4';
      const cyan400 = '#22d3ee';
      const teal500 = '#14b8a6';
      const white = '#ffffff';
      const gray400 = '#a3a3a3';
      const gray500 = '#737373';
      const green500 = '#22c55e';
      
      // Background - solid dark color for better contrast
      ctx.fillStyle = bgDark;
      ctx.roundRect(0, 0, width, height, 24);
      ctx.fill();
      
      // Subtle gradient overlay on background
      const bgGradient = ctx.createLinearGradient(0, 0, width, height);
      bgGradient.addColorStop(0, 'rgba(15, 26, 46, 0.5)');
      bgGradient.addColorStop(0.5, 'rgba(12, 18, 32, 0.3)');
      bgGradient.addColorStop(1, 'rgba(15, 26, 46, 0.5)');
      ctx.fillStyle = bgGradient;
      ctx.roundRect(0, 0, width, height, 24);
      ctx.fill();
      
      // Header gradient - more vibrant colors
      ctx.beginPath();
      const headerGradient = ctx.createLinearGradient(0, 0, width, 0);
      headerGradient.addColorStop(0, '#0e7490'); // cyan-700
      headerGradient.addColorStop(0.5, '#0891b2'); // cyan-600
      headerGradient.addColorStop(1, '#0d9488'); // teal-600
      ctx.fillStyle = headerGradient;
      ctx.roundRect(0, 0, width, 100, [24, 24, 0, 0]);
      ctx.fill();
      
      // Header bottom border for separation
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, 100);
      ctx.lineTo(width - 20, 100);
      ctx.stroke();
      
      // Header text
      ctx.fillStyle = '#ecfeff'; // cyan-50
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText('EVENT PASS', 70, 32);
      
      ctx.fillStyle = white;
      ctx.font = '900 26px system-ui, sans-serif';
      ctx.fillText(details.name, 70, 60);
      
      ctx.fillStyle = '#cffafe'; // cyan-100
      ctx.font = '400 11px system-ui, sans-serif';
      ctx.fillText(details.tagline, 70, 82);
      
      // Load and draw logo
      const loadImage = (src: string): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      };
      
      try {
        const logo = await loadImage('/logo.png');
        // Draw logo background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.roundRect(16, 22, 44, 44, 10);
        ctx.fill();
        ctx.drawImage(logo, 20, 26, 36, 36);
      } catch {
        // Logo failed to load, skip it
      }
      
      // Passenger section - adjusted Y positions for taller header
      ctx.fillStyle = gray500;
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText('PASSENGER', 20, 130);
      
      ctx.fillStyle = white;
      ctx.font = '700 18px system-ui, sans-serif';
      ctx.fillText(participant.name.substring(0, 30), 20, 155);
      
      ctx.fillStyle = gray400;
      ctx.font = '400 12px system-ui, sans-serif';
      ctx.fillText(participant.email.substring(0, 35), 20, 175);
      
      // Institution & Team boxes
      const boxY = 195;
      const boxHeight = 55;
      
      // Institution box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.roundRect(20, boxY, 170, boxHeight, 12);
      ctx.fill();
      
      ctx.fillStyle = gray500;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('INSTITUTION', 30, boxY + 20);
      
      ctx.fillStyle = white;
      ctx.font = '500 11px system-ui, sans-serif';
      const institution = participant.institution === 'JADAVPUR_UNIVERSITY' ? 'Jadavpur University' : participant.institution;
      ctx.fillText(institution.substring(0, 20), 30, boxY + 38);
      
      // Team box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.roundRect(200, boxY, 180, boxHeight, 12);
      ctx.fill();
      
      ctx.fillStyle = gray500;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('TEAM', 210, boxY + 20);
      
      ctx.fillStyle = white;
      ctx.font = '500 11px system-ui, sans-serif';
      ctx.fillText((team?.name || 'Individual').substring(0, 20), 210, boxY + 38);
      
      // Flight style JU -> MTC - adjusted Y
      const flightY = 280;
      ctx.fillStyle = white;
      ctx.font = '900 28px system-ui, sans-serif';
      ctx.fillText('JU', 40, flightY);
      ctx.fillText('MTC', 320, flightY);
      
      ctx.fillStyle = gray500;
      ctx.font = '400 10px system-ui, sans-serif';
      ctx.fillText('Gate Open', 35, flightY + 18);
      ctx.fillText('Destination', 310, flightY + 18);
      
      // Dashed line between
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.3)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(100, flightY - 10);
      ctx.lineTo(300, flightY - 10);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // Plane icon (simple triangle)
      ctx.fillStyle = cyan400;
      ctx.beginPath();
      ctx.moveTo(200, flightY - 18);
      ctx.lineTo(208, flightY - 5);
      ctx.lineTo(192, flightY - 5);
      ctx.closePath();
      ctx.fill();
      
      // Date/Time/Venue boxes - adjusted Y
      const infoY = 325;
      const boxW = 115;
      
      // Date
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.roundRect(20, infoY, boxW, 65, 12);
      ctx.fill();
      ctx.fillStyle = gray500;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('DATE', 55, infoY + 25);
      ctx.fillStyle = white;
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText(details.day1, 45, infoY + 42);
      ctx.fillText(details.day2, 45, infoY + 56);
      
      // Time
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.roundRect(145, infoY, boxW, 65, 12);
      ctx.fill();
      ctx.fillStyle = gray500;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('TIME', 185, infoY + 25);
      ctx.fillStyle = white;
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText(details.time, 155, infoY + 45);
      
      // Venue
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.roundRect(270, infoY, boxW, 65, 12);
      ctx.fill();
      ctx.fillStyle = gray500;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('VENUE', 305, infoY + 25);
      ctx.fillStyle = white;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('Tequip', 300, infoY + 42);
      ctx.fillText('402', 285, infoY + 56);
      
      // Tear line circles - adjusted Y
      ctx.fillStyle = '#070b12';
      ctx.beginPath();
      ctx.arc(-10, 415, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(width + 10, 415, 15, 0, Math.PI * 2);
      ctx.fill();
      
      // Dashed separator line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(20, 415);
      ctx.lineTo(width - 20, 415);
      ctx.stroke();
      ctx.setLineDash([]);
      
      // QR Code section - adjusted Y
      try {
        const qrImg = await loadImage(qrImage);
        // White background for QR
        ctx.fillStyle = white;
        ctx.roundRect(25, 435, 130, 130, 16);
        ctx.fill();
        ctx.drawImage(qrImg, 35, 445, 110, 110);
      } catch {
        // QR failed to load
        ctx.fillStyle = white;
        ctx.roundRect(25, 435, 130, 130, 16);
        ctx.fill();
        ctx.fillStyle = gray500;
        ctx.font = '12px system-ui';
        ctx.fillText('QR Code', 60, 505);
      }
      
      // Boarding pass info - adjusted Y
      ctx.fillStyle = gray500;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('BOARDING PASS NO.', 175, 450);
      ctx.fillStyle = cyan400;
      ctx.font = '700 12px monospace';
      ctx.fillText(qrToken.slice(0, 8).toUpperCase(), 175, 470);
      
      ctx.fillStyle = gray500;
      ctx.font = '600 9px system-ui, sans-serif';
      ctx.fillText('LOCATION', 175, 495);
      ctx.fillStyle = white;
      ctx.font = '500 12px system-ui, sans-serif';
      ctx.fillText(details.location, 175, 513);
      ctx.fillStyle = gray400;
      ctx.font = '400 10px system-ui, sans-serif';
      ctx.fillText(details.address.substring(0, 28), 175, 530);
      
      // Confirmed badge - adjusted Y
      ctx.fillStyle = 'rgba(34, 197, 94, 0.1)';
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.3)';
      ctx.lineWidth = 1;
      ctx.roundRect(175, 545, 90, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = green500;
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillText('● CONFIRMED', 185, 560);
      
      // Footer
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.fillRect(0, height - 40, width, 40);
      ctx.fillStyle = gray500;
      ctx.font = '500 11px system-ui, sans-serif';
      ctx.fillText(details.organizer, 50, height - 18);
      ctx.fillStyle = '#525252';
      ctx.font = '400 10px system-ui, sans-serif';
      ctx.fillText('Show at entry gate', 290, height - 18);
      
      // Try to draw footer logo
      try {
        const footerLogo = await loadImage('/logo.png');
        ctx.drawImage(footerLogo, 16, height - 32, 24, 24);
      } catch {
        // Skip
      }
      
      // Download
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `boarding-pass-${participant.name.replace(/\s+/g, '-').toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setDownloadSuccess(true);
      setIsDownloading(false);
      setTimeout(() => setDownloadSuccess(false), 3000);
      
    } catch (err) {
      console.error("Canvas error:", err);
      setIsDownloading(false);
      
      const errorMessage = err instanceof Error ? err.message : String(err);
      if (confirm(`Download failed: ${errorMessage}\n\nWould you like to take a screenshot instead?`)) {
        alert('Please use your device\'s screenshot feature:\n\n• Desktop: Press PrtScn or Cmd+Shift+4\n• Mobile: Power + Volume Down');
      }
    }
  }, [participant, qrImage, qrToken, team, isDownloading]);

  const passContent = (
    <div
      ref={boardingPassRef}
      className="w-full bg-gradient-to-br from-[#070b12] via-[#0a1018] to-[#070b12] rounded-2xl overflow-hidden shadow-xl border border-cyan-500/20"
    >
      {/* Compact Header */}
      <div className="relative bg-gradient-to-r from-cyan-700 via-cyan-600 to-teal-600 px-4 py-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            {/* JUMTC Logo */}
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="JUMTC" className="w-7 h-7 object-contain" />
            </div>
            <div>
              <h1 className="text-white text-lg font-black tracking-tight">{details.name}</h1>
              <p className="text-cyan-100 text-[10px]">{details.tagline}</p>
            </div>
          </div>
          <Plane className="w-5 h-5 text-white/80 rotate-45" />
        </div>
      </div>

      {/* Compact Passenger Info */}
      <div className="px-4 py-3 border-b border-dashed border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm truncate">{participant.name}</p>
            <p className="text-neutral-400 text-xs truncate">{participant.email}</p>
          </div>
        </div>
        
        {/* Institution & Team - Compact */}
        <div className="mt-2.5 flex gap-2 text-xs">
          <div className="flex-1 bg-white/[0.03] rounded-lg px-2.5 py-2">
            <p className="text-neutral-500 text-[10px] uppercase mb-0.5">Institution</p>
            <p className="text-white font-medium truncate">
              {participant.institution === "JADAVPUR_UNIVERSITY" ? "Jadavpur Univ." : participant.institution.substring(0, 15)}
            </p>
          </div>
          <div className="flex-1 bg-white/[0.03] rounded-lg px-2.5 py-2">
            <p className="text-neutral-500 text-[10px] uppercase mb-0.5">Team</p>
            <p className="text-white font-medium truncate">{team?.name || "Individual"}</p>
          </div>
        </div>
      </div>

      {/* Compact Flight Style */}
      <div className="px-4 py-3 border-b border-dashed border-white/10">
        <div className="flex items-center justify-between mb-3">
          <div className="text-center">
            <p className="text-2xl font-black text-white">JU</p>
            <p className="text-neutral-500 text-[10px]">Gate Open</p>
          </div>
          <div className="flex-1 mx-3 relative">
            <div className="border-t-2 border-dashed border-cyan-500/30"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0a1018] px-1.5">
              <Plane className="w-4 h-4 text-cyan-400 rotate-90" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-white">MTC</p>
            <p className="text-neutral-500 text-[10px]">Destination</p>
          </div>
        </div>
        
        {/* Date/Time/Venue - Compact Grid */}
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="bg-white/[0.03] rounded-lg py-2 px-1">
            <Calendar className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-0.5" />
            <p className="text-white text-[10px] font-semibold">{details.day1}</p>
            <p className="text-white text-[10px] font-semibold">{details.day2}</p>
          </div>
          <div className="bg-white/[0.03] rounded-lg py-2 px-1">
            <Clock className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-0.5" />
            <p className="text-white text-[10px] font-semibold leading-tight">10:00 AM</p>
            <p className="text-neutral-400 text-[9px]">onwards</p>
          </div>
          <div className="bg-white/[0.03] rounded-lg py-2 px-1">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-0.5" />
            <p className="text-white text-[10px] font-semibold leading-tight">Tequip</p>
            <p className="text-white text-[10px] font-semibold leading-tight">402</p>
          </div>
        </div>
      </div>

      {/* Tear Line */}
      <div className="relative h-0">
        <div className="absolute -left-2.5 -top-2.5 w-5 h-5 bg-[#0a0a0a] rounded-full"></div>
        <div className="absolute -right-2.5 -top-2.5 w-5 h-5 bg-[#0a0a0a] rounded-full"></div>
      </div>

      {/* QR Code Section - Compact */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-3">
          {/* QR Code */}
          <div className="bg-white rounded-xl p-2 shadow-lg flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrImage} alt="QR Code" className="w-24 h-24" />
          </div>
          
          {/* Boarding Info */}
          <div className="flex-1 min-w-0">
            <div className="mb-2">
              <p className="text-neutral-500 text-[10px] uppercase">Pass No.</p>
              <p className="text-cyan-400 font-mono text-xs font-bold">{qrToken.slice(0, 8).toUpperCase()}</p>
            </div>
            <div className="mb-2">
              <p className="text-neutral-500 text-[10px] uppercase">Location</p>
              <p className="text-white text-xs font-medium">{details.location}</p>
              <p className="text-neutral-400 text-[10px] truncate">{details.address}</p>
            </div>
            <div className="inline-flex items-center gap-1 bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-400 text-[10px] font-semibold">CONFIRMED</span>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Footer */}
      <div className="bg-white/[0.02] px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="JUMTC" className="w-5 h-5 object-contain" />
          <span className="text-neutral-500 text-[10px] font-medium">{details.organizer}</span>
        </div>
        <p className="text-neutral-600 text-[10px]">Show at entry gate</p>
      </div>
    </div>
  );

  // Incomplete team overlay message
  const incompleteTeamOverlay = (
    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-black/60 backdrop-blur-sm">
      <div className="text-center px-6 py-8 max-w-xs">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-cyan-500/20 to-teal-500/20 border border-cyan-500/30 flex items-center justify-center">
          <Users className="w-8 h-8 text-cyan-400" />
        </div>
        <h3 className="text-white font-bold text-lg mb-2">Complete Your Team</h3>
        <p className="text-neutral-300 text-sm mb-3">
          You need <span className="text-cyan-400 font-semibold">{minSize} members</span> to unlock your boarding pass.
        </p>
        <div className="flex items-center justify-center gap-2 text-sm">
          <span className="text-neutral-400">Current:</span>
          <span className="text-cyan-400 font-bold">{teamMemberCount}/{minSize}</span>
          <span className="text-neutral-500">members</span>
        </div>
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center justify-center gap-2 text-amber-400 text-xs">
            <UserPlus className="w-4 h-4" />
            <span>Invite friends or join a team!</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-sm mx-auto space-y-3">
      {/* Pass with blur effect when team is incomplete */}
      <div className="relative">
        <div className={isTeamComplete ? "" : "blur-md select-none pointer-events-none"}>
          {passContent}
        </div>
        {!isTeamComplete && incompleteTeamOverlay}
      </div>
      
      <button
        onClick={handleDownload}
        disabled={isDownloading || !isTeamComplete}
        className={`w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all shadow-lg ${
          !isTeamComplete
            ? "bg-neutral-700 text-neutral-400 cursor-not-allowed"
            : downloadSuccess 
              ? "bg-green-600 text-white shadow-green-500/20" 
              : "bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white shadow-cyan-500/20"
        } disabled:opacity-70 disabled:cursor-not-allowed`}
      >
        {!isTeamComplete ? (
          <>
            <Users className="w-4 h-4" />
            Complete team to download
          </>
        ) : isDownloading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating...
          </>
        ) : downloadSuccess ? (
          <>
            <Download className="w-4 h-4" />
            ✓ Saved!
          </>
        ) : (
          <>
            <Download className="w-4 h-4" />
            Download Pass
          </>
        )}
      </button>
      
      {downloadSuccess && (
        <p className="text-center text-green-400 text-xs">
          ✓ Boarding pass saved to your device!
        </p>
      )}
    </div>
  );
}

