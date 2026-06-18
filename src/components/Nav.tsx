// src/components/Nav.tsx
"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Blogs", href: "/blogs" },
  { label: "Events", href: "/events" },
  { label: "Projects", href: "/projects" },
  { label: "Members", href: "/members" },
];

export default function Nav() {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
          scrolled || mobileOpen
            ? "bg-[#0a0a0a]/70 backdrop-blur-2xl border-b border-white/[0.06] shadow-[0_4px_30px_rgba(0,0,0,0.4)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px]">
            {/* ─── Logo ─── */}
            <Link
              href="/"
              className="flex items-center gap-3 group"
              aria-label="Go to homepage"
              onClick={closeMobile}
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden ring-1 ring-white/10 group-hover:ring-cyan-500/40 transition-all duration-300 flex-shrink-0">
                <Image
                  src="/logo.svg"
                  alt="Mechatronics Club logo"
                  width={40}
                  height={40}
                  priority
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[15px] font-bold leading-tight tracking-tight">
                  <span className="text-cyan-400">Mechatronics</span>{" "}
                  <span className="text-white">Club</span>
                </span>
                <span className="text-[10px] text-neutral-500 tracking-[0.15em] uppercase leading-tight">
                  Jadavpur University
                </span>
              </div>
            </Link>

            {/* ─── Desktop Links ─── */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                      active
                        ? "text-cyan-400 bg-cyan-400/[0.08]"
                        : "text-neutral-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* ─── Mobile Hamburger ─── */}
            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="md:hidden relative w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.1] transition-all duration-300"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              <div className="relative w-5 h-5">
                <Menu
                  className={`absolute inset-0 w-5 h-5 text-white transition-all duration-300 ${
                    mobileOpen
                      ? "rotate-90 opacity-0 scale-75"
                      : "rotate-0 opacity-100 scale-100"
                  }`}
                />
                <X
                  className={`absolute inset-0 w-5 h-5 text-white transition-all duration-300 ${
                    mobileOpen
                      ? "rotate-0 opacity-100 scale-100"
                      : "-rotate-90 opacity-0 scale-75"
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* ─── Mobile Menu Panel ─── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
            mobileOpen ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-4 pb-6 pt-2 border-t border-white/[0.06]">
            <div className="flex flex-col gap-1">
              {navItems.map((item, i) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobile}
                    className={`relative group flex items-center px-4 py-3 rounded-xl text-[15px] font-medium transition-all duration-300 overflow-hidden ${
                      active
                        ? "text-cyan-400 bg-cyan-400/[0.06]"
                        : "text-neutral-300 hover:text-white hover:bg-white/[0.05]"
                    }`}
                    style={{
                      transitionDelay: mobileOpen ? `${i * 50}ms` : "0ms",
                      transform: mobileOpen
                        ? "translateX(0)"
                        : "translateX(-12px)",
                      opacity: mobileOpen ? 1 : 0,
                    }}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-cyan-400" />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* ─── Backdrop overlay for mobile ─── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[99] bg-black/60 backdrop-blur-sm md:hidden transition-opacity duration-300"
          onClick={closeMobile}
          aria-hidden
        />
      )}
    </>
  );
}