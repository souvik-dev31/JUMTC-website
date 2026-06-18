// src/app/(public)/founders/page.tsx
import React from "react";
import Image from "next/image";
import { Sparkles, GraduationCap, Linkedin, Mail, Quote } from "lucide-react";

// --- Founder Data ---
const founders = [
  {
    name: "Diptanshu Chakraborty",
    role: "Founding Chairperson",
    batch: "Batch of 2026",
    department: "Civil Engineering",
    image: "/images/about/diptanshu.png",
    bio: "Visionary leader who conceived and established the Mechatronics Club at Jadavpur University. Spearheaded the club\u2019s first robotics projects and laid the groundwork for a thriving interdisciplinary engineering community.",
    linkedin: "https://www.linkedin.com/in/diptanshu-chakrabartty/",
    email: "founder1@jumtc.com",
    quote: "Innovation begins where disciplines converge.",
  },
  {
    name: "Saptarshi Maity",
    role: "Founding Secretary",
    batch: "Batch of 2026",
    department: "Metallurgical and Material Engineering",
    image: "/images/about/saptarshi.jpg",
    bio: "Instrumental in building the club\u2019s organizational framework and recruiting the founding team. Brought deep expertise in embedded systems and circuit design that shaped the club\u2019s technical direction from day one.",
    linkedin: "https://www.linkedin.com/in/saptarshi-maity/",
    email: "founder2@jumtc.com",
    quote: "Great teams build great machines.",
  },
  {
    name: "Animesh Majumder",
    role: "Founding Operations Lead",
    batch: "Batch of 2026",
    department: "Metallurgical and Material Engineering",
    image: "/images/about/animesh.jpg",
    bio: "Managed logistics, funding, and external partnerships that brought the club its first sponsorships and workshop opportunities. Bridged the gap between engineering talent and real-world opportunities for the team.",
    linkedin: "https://www.linkedin.com/in/animesh-majumder-333908214/",
    email: "founder3@jumtc.com",
    quote: "Build it, break it, build it better.",
  },
  {
    name: "Sayan Sah",
    role: "Founding Technical Lead",
    batch: "Batch of 2026",
    department: "Metallurgical and Material Engineering",
    image: "/images/about/sayan.png",
    bio: "Architected the club\u2019s first competitive rover and mentored junior members in ROS, computer vision, and autonomous navigation. His hands-on approach set the standard for engineering excellence within JUMTC.",
    linkedin: "https://www.linkedin.com/in/sayan-sah-3a6529212/",
    email: "founder4@jumtc.com",
    quote: "Execution is what turns ideas into impact.",
  },
];

// --- Founder Card Component ---
const FounderCard = ({
  founder,
  index,
}: {
  founder: (typeof founders)[0];
  index: number;
}) => {
  const accentColors = [
    "from-cyan-500 to-blue-600",
    "from-purple-500 to-indigo-600",
    "from-orange-500 to-red-600",
    "from-emerald-500 to-teal-600",
  ];
  const borderColors = [
    "hover:border-cyan-500/50",
    "hover:border-purple-500/50",
    "hover:border-orange-500/50",
    "hover:border-emerald-500/50",
  ];
  const glowColors = [
    "hover:shadow-[0_0_40px_-8px_rgba(6,182,212,0.25)]",
    "hover:shadow-[0_0_40px_-8px_rgba(168,85,247,0.25)]",
    "hover:shadow-[0_0_40px_-8px_rgba(249,115,22,0.25)]",
    "hover:shadow-[0_0_40px_-8px_rgba(16,185,129,0.25)]",
  ];
  const textAccent = [
    "text-cyan-400",
    "text-purple-400",
    "text-orange-400",
    "text-emerald-400",
  ];

  return (
    <div
      className={`group relative bg-neutral-900/60 backdrop-blur-sm border border-neutral-800 ${borderColors[index]} rounded-2xl overflow-hidden transition-all duration-500 ${glowColors[index]}`}
    >
      {/* Top gradient bar */}
      <div
        className={`h-1 w-full bg-gradient-to-r ${accentColors[index]} opacity-60 group-hover:opacity-100 transition-opacity duration-500`}
      />

      <div className="p-6 sm:p-8">
        {/* Photo + Name Row */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 mb-5">
            {/* Animated ring */}
            <div
              className={`absolute -inset-1 rounded-full bg-gradient-to-r ${accentColors[index]} opacity-0 group-hover:opacity-40 blur-md transition-opacity duration-500`}
            />
            <div className="relative w-full h-full rounded-full overflow-hidden ring-2 ring-neutral-700 group-hover:ring-neutral-600 transition-all duration-500">
              <Image
                src={founder.image}
                alt={founder.name}
                fill
                unoptimized={true}
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
            {/* Role badge */}
            <div
              className={`absolute -bottom-2 left-1/2 -translate-x-1/2 bg-neutral-900 border border-neutral-700 px-3 py-1 rounded-full whitespace-nowrap`}
            >
              <span
                className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${textAccent[index]}`}
              >
                {founder.role}
              </span>
            </div>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold text-white mt-2 group-hover:text-white transition-colors">
            {founder.name}
          </h3>
          <p className="text-neutral-500 text-sm mt-1">{founder.department}</p>
          <p className={`text-xs font-semibold mt-1 ${textAccent[index]}`}>
            {founder.batch}
          </p>
        </div>

        {/* Quote */}
        <div className="relative mb-5 px-4">
          <Quote
            className={`absolute -top-1 -left-0 w-5 h-5 ${textAccent[index]} opacity-40`}
          />
          <p className="text-neutral-400 text-sm italic leading-relaxed pl-5">
            &ldquo;{founder.quote}&rdquo;
          </p>
        </div>

        {/* Bio */}
        <p className="text-neutral-400 text-sm leading-relaxed mb-6">
          {founder.bio}
        </p>

        {/* Social Links */}
        <div className="flex items-center justify-center gap-3 pt-4 border-t border-neutral-800">
          {founder.linkedin && founder.linkedin !== "#" && (
            <a
              href={founder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-neutral-800/50 hover:bg-neutral-700/50 text-neutral-400 hover:text-white transition-all duration-300"
              aria-label={`${founder.name} LinkedIn`}
            >
              <Linkedin className="w-4 h-4" />
            </a>
          )}
          {founder.email && (
            <a
              href={`mailto:${founder.email}`}
              className="p-2 rounded-lg bg-neutral-800/50 hover:bg-neutral-700/50 text-neutral-400 hover:text-white transition-all duration-300"
              aria-label={`Email ${founder.name}`}
            >
              <Mail className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---
export default function FoundersPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/8 rounded-full blur-[120px] animate-pulse" />
        <div
          className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-purple-500/8 rounded-full blur-[120px] animate-pulse"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute top-2/3 left-1/2 w-72 h-72 bg-blue-500/6 rounded-full blur-[100px] animate-pulse"
          style={{ animationDelay: "4s" }}
        />
      </div>

      <main className="relative pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full mb-4 sm:mb-6">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-cyan-400 uppercase tracking-wider font-semibold">
              The Pioneers
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold mb-6 tracking-tight">
            Our{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600">
              Founders
            </span>
          </h1>

          <p className="text-neutral-400 max-w-2xl mx-auto text-lg leading-relaxed">
            The visionaries who laid the foundation for Jadavpur University
            Mechatronics Club in 2023. Their passion for robotics, engineering, and
            innovation continues to inspire every generation of JUMTC members.
          </p>
        </div>

        {/* Timeline accent line */}
        <div className="flex justify-center mb-16">
          <div className="flex items-center gap-3">
            <div className="h-[2px] w-12 bg-gradient-to-r from-transparent to-cyan-500/50" />
            <GraduationCap className="w-6 h-6 text-cyan-400/60" />
            <div className="h-[2px] w-12 bg-gradient-to-l from-transparent to-cyan-500/50" />
          </div>
        </div>

        {/* Founders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {founders.map((founder, idx) => (
            <FounderCard key={idx} founder={founder} index={idx} />
          ))}
        </div>

        {/* Bottom CTA / Quote Section */}
        <div className="mt-24 text-center">
          <div className="inline-block bg-neutral-900/50 border border-neutral-800 rounded-2xl p-8 sm:p-12 max-w-3xl">
            <Quote className="w-8 h-8 text-cyan-400/30 mx-auto mb-4" />
            <p className="text-xl sm:text-2xl font-semibold text-neutral-300 italic leading-relaxed mb-4">
              &ldquo;We didn&rsquo;t just start a club — we started a
              movement. A place where curiosity meets creation, and where
              every student can push the boundaries of what&rsquo;s
              possible.&rdquo;
            </p>
            <p className="text-sm text-neutral-500 uppercase tracking-wider font-semibold">
              — The Founding Team, JUMTC
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
