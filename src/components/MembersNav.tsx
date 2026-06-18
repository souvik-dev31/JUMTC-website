"use client";

import React, { useEffect, useState } from "react";
import {
  GraduationCap,
  Award,
  Code,
  Wrench,
  Zap,
  User,
} from "lucide-react";

type TeamNav = { id: string; name: string };
type IconComponent = React.ComponentType<{ className?: string }>;

const teamIconMap: Record<string, IconComponent> = {
  Software: Code,
  Electronics: Zap,
  Hardware: Wrench,
};

export default function MembersNav({ teams }: { teams: TeamNav[] }) {
  const [activeSection, setActiveSection] = useState("");

  const links = [
    { href: "#faculty", id: "faculty", label: "Faculty", Icon: GraduationCap },
    { href: "#executives", id: "executives", label: "Executives", Icon: Award },
    ...teams.map((t) => ({
      href: `#${t.name.toLowerCase()}`,
      id: t.name.toLowerCase(),
      label: t.name,
      Icon: teamIconMap[t.name] ?? User,
    })),
  ];

  useEffect(() => {
    const observers = new Map();

    const observerCallback: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -70% 0px", // triggers when section is in upper middle
      threshold: 0,
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    links.forEach((link) => {
      const element = document.getElementById(link.id);
      if (element) {
        observer.observe(element);
        observers.set(link.id, element);
      }
    });

    return () => {
      observers.forEach((element) => observer.unobserve(element));
    };
  }, [links]);

  return (
    <div className="sticky top-20 z-40 mb-16 flex justify-center w-full px-4 sm:px-0">
      {/* Floating Glass Dock */}
      <div className="flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-1.5 shadow-[0_8px_30px_rgb(0,0,0,0.12)] max-w-[95vw] sm:max-w-max snap-x snap-mandatory">
        {links.map((link) => {
          const isActive = activeSection === link.id;
          return (
            <a
              key={link.id}
              href={link.href}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 whitespace-nowrap shrink-0 snap-center group ${
                isActive
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                  : "text-neutral-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <link.Icon className={`w-4 h-4 transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`} />
              <span>{link.label}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}