"use client";

import React from "react";
import {
  Github,
  Linkedin,
  Mail,
  User,
  Terminal,
  Cpu
} from "lucide-react";

export type StaticMemberData = {
  name: string;
  role: string;
  image?: string | null;
  email?: string;
  linkedin?: string;
  department?: string;
};

export type MemberData = {
  id: string;
  name: string;
  userId: string;
  memberId: string;
  image: string | null;
  clubImage: string | null;
  avatar: string | null;
  email: string | null;
  github: string | null;
  linkedin: string | null;
  designation: string;
};

/* ──────────────────────────────────────────────
   Faculty Card 
   ────────────────────────────────────────────── */
export function FacultyCard({ member }: { member: StaticMemberData }) {
  const hasImage = !!member.image;

  return (
    <div className="relative group w-full h-[320px] sm:h-[420px] rounded-3xl overflow-hidden bg-neutral-900 border border-white/5 shadow-2xl cursor-pointer">
      {/* Image layer */}
      {hasImage ? (
        <img
          src={member.image!}
          alt={member.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 z-0"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center transition-transform duration-700 group-hover:scale-105 z-0">
          <Terminal className="w-16 h-16 text-neutral-700" />
        </div>
      )}
      
      {/* Base Gradient for text legibility (fades out as glass panel expands) */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 transition-opacity duration-500 pointer-events-none group-hover:opacity-0"></div>

      {/* Glass Panel */}
      <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 p-5 transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:bg-black/60 group-hover:shadow-[0_0_30px_-5px_rgba(34,211,238,0.2)] z-20">
        
        <div className="flex flex-col">
          <span className="font-medium text-cyan-400 text-[10px] sm:text-xs tracking-widest uppercase mb-1">
            {member.role}
          </span>
          <h3 className="font-semibold text-white text-xl sm:text-2xl tracking-tight leading-tight">
            {member.name}
          </h3>
        </div>

        {/* Expandable Revealed Data */}
        <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]">
          <div className="overflow-hidden">
            <div className="pt-4 flex flex-col gap-4">
              {member.department && (
                <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
                  {member.department}
                </p>
              )}
              <div className="flex items-center gap-3">
                {member.linkedin && (
                  <a href={member.linkedin} className="text-neutral-400 hover:text-cyan-400 transition-colors" title="LinkedIn">
                    <Linkedin className="w-5 h-5" />
                  </a>
                )}
                {member.email && (
                  <a href={`mailto:${member.email}`} className="text-neutral-400 hover:text-cyan-400 transition-colors" title="Email">
                    <Mail className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Executive Card 
   ────────────────────────────────────────────── */
export function ExecutiveCard({ member }: { member: StaticMemberData }) {
  const hasImage = !!member.image;

  return (
    <div className="relative group w-full h-[280px] sm:h-[380px] rounded-3xl overflow-hidden bg-neutral-900 border border-white/5 shadow-2xl cursor-pointer">
      {hasImage ? (
        <img
          src={member.image!}
          alt={member.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 z-0"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center transition-transform duration-700 group-hover:scale-105 z-0">
           <Cpu className="w-14 h-14 text-neutral-700" />
        </div>
      )}
      
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 transition-opacity duration-500 pointer-events-none group-hover:opacity-0"></div>

      <div className="absolute inset-x-2 bottom-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 p-4 transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:bg-black/60 group-hover:shadow-[0_0_30px_-5px_rgba(34,211,238,0.2)] z-20">
        <div className="flex flex-col">
          <span className="font-medium text-cyan-400 text-[10px] tracking-widest uppercase mb-1">
            {member.role}
          </span>
          <h3 className="font-semibold text-white text-lg sm:text-xl tracking-tight leading-tight w-full truncate">
            {member.name}
          </h3>
        </div>

        <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]">
          <div className="overflow-hidden">
            <div className="pt-3 flex items-center gap-3">
                {member.linkedin && (
                  <a href={member.linkedin} className="text-neutral-400 hover:text-cyan-400 transition-colors" title="LinkedIn">
                    <Linkedin className="w-4 h-4 sm:w-5 sm:h-5" />
                  </a>
                )}
                {member.email && (
                  <a href={`mailto:${member.email}`} className="text-neutral-400 hover:text-cyan-400 transition-colors" title="Email">
                    <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
                  </a>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Regular Member Card 
   ────────────────────────────────────────────── */
export function MemberCard({ member, isLead = false }: { member: MemberData; isLead?: boolean }) {
  const frontImage = member.clubImage || member.image;
  const hasFrontImage = !!frontImage;
  
  const accentText = isLead ? "text-cyan-300" : "text-cyan-500";
  const glowHover = isLead ? "group-hover:shadow-[0_0_20px_-5px_rgba(103,232,249,0.3)]" : "group-hover:shadow-[0_0_20px_-5px_rgba(6,182,212,0.2)]";
  
  return (
    <div className={`relative group w-full h-[240px] sm:h-[300px] rounded-2xl overflow-hidden bg-neutral-900 border border-white/5 shadow-xl cursor-pointer`}>
      {hasFrontImage ? (
        <img
          src={frontImage!}
          alt={member.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 z-0"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center transition-transform duration-700 group-hover:scale-105 z-0">
          <User className="w-10 h-10 text-neutral-700" />
        </div>
      )}
      
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10 transition-opacity duration-500 pointer-events-none group-hover:opacity-0"></div>

      <div className={`absolute inset-x-2 bottom-2 rounded-xl bg-black/40 backdrop-blur-xl border border-white/10 p-3 transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:bg-black/60 ${glowHover} z-20`}>
        <div className="flex flex-col">
          {isLead && (
            <span className={`font-medium ${accentText} text-[9px] tracking-widest uppercase mb-1`}>
              Sys.Lead
            </span>
          )}
          {!isLead && <div className="h-1"></div>}
          <h3 className="font-semibold text-white text-sm sm:text-base tracking-tight leading-tight truncate">
            {member.name}
          </h3>
        </div>

        <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]">
          <div className="overflow-hidden">
            <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-neutral-400 text-[10px] font-mono mr-1">
                  ID:{member.memberId || 'N/A'}
                </span>

                {member.github && (
                  <a href={member.github} className="text-neutral-400 hover:text-white transition-colors" title="GitHub">
                    <Github className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </a>
                )}
                {member.linkedin && (
                  <a href={member.linkedin} className="text-neutral-400 hover:text-cyan-400 transition-colors" title="LinkedIn">
                    <Linkedin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </a>
                )}
                {member.email && (
                  <a href={`mailto:${member.email}`} className="text-neutral-400 hover:text-cyan-400 transition-colors" title="Email">
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </a>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
