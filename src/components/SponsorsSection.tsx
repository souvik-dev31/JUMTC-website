'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { X, ChevronRight, Heart } from 'lucide-react';

// --- Sponsor Data ---

interface Sponsor {
    name: string;
    description?: string;
    logo?: string; // path relative to /images/sponsors/
    isIndividual?: boolean;
}

interface YearGroup {
    year: string;
    sponsors: Sponsor[];
}

const sponsorsByYear: YearGroup[] = [
    {
        year: '2023–2024',
        sponsors: [
            { name: 'Dr. Debasish Hajra', isIndividual: true },
            { name: 'Batch of 1984', description: 'Mechanical Engineering Department, JU' },
            { name: 'Ansys', logo: '/images/sponsors/ansys.png' },
            { name: 'Solidworks', logo: '/images/sponsors/solidworks.png' },
            { name: 'Circuitician', logo: '/images/sponsors/circuitician.png' },
            { name: 'Bholanath Stepper Motors', logo: '/images/sponsors/bholanath.png' },
        ],
    },
    {
        year: '2024–2025',
        sponsors: [
            { name: 'Dr. Debasish Hajra', isIndividual: true },
            { name: 'Mr. Krishanu Banerjee', description: 'Dept. of Civil Engg, 1984, JU', isIndividual: true },
        ],
    },
    {
        year: '2025–2026',
        sponsors: [
            { name: 'GJUAF', logo: '/images/sponsors/GJUAF.png' },
            { name: 'Mr. Debabrata Das', description: 'Dept. of Printing Engineering, 1994, JU', isIndividual: true },
            { name: 'Balmer Lewrie', logo: '/images/sponsors/balmer.png' },
            { name: 'Vektor3D', logo: '/images/sponsors/vektor3d.png' },
            { name: 'Shree Rapid Technologies', logo: '/images/sponsors/shree_rapid_tech.png' },
            { name: 'Mr. Jahar Bhattacharya', description: 'Dept. of Mechanical Engg, 1966, JU', isIndividual: true },
        ],
    },
];

// Only orgs/companies for the homepage strip (no individuals)
const homepageSponsors: Sponsor[] = [
    { name: 'GJUAF', logo: '/images/sponsors/GJUAF.png' },
    { name: 'Ansys', logo: '/images/sponsors/ansys.png' },
    { name: 'Solidworks', logo: '/images/sponsors/solidworks.png' },
    { name: 'Balmer Lewrie', logo: '/images/sponsors/balmer.png' },
    { name: 'Shree Rapid Technologies', logo: '/images/sponsors/shree_rapid_tech.png' },
    { name: 'Vektor3D', logo: '/images/sponsors/vektor3d.png' },
    { name: 'Circuitician', logo: '/images/sponsors/circuitician.png' },
    { name: 'Bholanath Stepper Motors', logo: '/images/sponsors/bholanath.png' },
];

// --- Color palette for text badges (used for non-logo sponsors) ---
const badgeColors = [
    'from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-300',
    'from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-300',
    'from-orange-500/20 to-red-500/20 border-orange-500/30 text-orange-300',
    'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-300',
    'from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-300',
    'from-yellow-500/20 to-amber-500/20 border-yellow-500/30 text-yellow-300',
    'from-rose-500/20 to-pink-500/20 border-rose-500/30 text-rose-300',
    'from-teal-500/20 to-cyan-500/20 border-teal-500/30 text-teal-300',
];

const yearAccentColors: Record<string, string> = {
    '2023–2024': 'text-cyan-400',
    '2024–2025': 'text-purple-400',
    '2025–2026': 'text-orange-400',
};

// --- Logo Card for homepage ---
const SponsorLogoCard = ({ sponsor }: { sponsor: Sponsor }) => (
    <div className="group relative bg-neutral-900/60 border border-neutral-800 hover:border-cyan-500/40 rounded-2xl p-6 flex items-center justify-center transition-all duration-300 hover:shadow-[0_0_25px_-5px_rgba(6,182,212,0.15)] hover:scale-105 min-h-[100px]">
        {sponsor.logo ? (
            <Image
                src={sponsor.logo}
                alt={sponsor.name}
                width={140}
                height={60}
                className="object-contain max-h-[50px] w-auto brightness-90 group-hover:brightness-110 transition-all duration-300"
            />
        ) : (
            <span className="text-sm font-bold text-neutral-400 group-hover:text-cyan-300 transition-colors text-center">
                {sponsor.name}
            </span>
        )}
    </div>
);

// --- Badge for overlay ---
const OverlaySponsorCard = ({ sponsor, index }: { sponsor: Sponsor; index: number }) => {
    const colorClass = badgeColors[index % badgeColors.length];

    if (sponsor.logo) {
        return (
            <div className="group relative bg-white border border-neutral-200 hover:border-cyan-400/60 rounded-xl p-5 flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 min-h-[110px] gap-3 shadow-sm">
                <Image
                    src={sponsor.logo}
                    alt={sponsor.name}
                    width={120}
                    height={50}
                    className="object-contain max-h-[45px] w-auto transition-all duration-300"
                />
                <span className="text-xs text-neutral-600 font-medium">{sponsor.name}</span>
            </div>
        );
    }

    return (
        <div className="group relative bg-white border border-neutral-200 hover:border-cyan-400/60 rounded-xl p-5 flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 min-h-[110px] shadow-sm gap-2">
            <span className="font-bold text-neutral-800 text-base">{sponsor.name}</span>
            {sponsor.description && (
                <span className="text-neutral-500 text-xs">{sponsor.description}</span>
            )}
        </div>
    );
};

// --- Overlay Modal ---
const SponsorsOverlay = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center sponsor-overlay-backdrop"
            onClick={(e: React.MouseEvent) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

            <div className="relative z-10 w-full max-w-4xl max-h-[85vh] mx-4 bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden sponsor-overlay-content">
                {/* Header */}
                <div className="sticky top-0 z-20 bg-neutral-950/90 backdrop-blur-xl border-b border-neutral-800 px-8 py-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-white">
                            Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Sponsors</span>
                        </h2>
                        <p className="text-neutral-500 text-sm mt-1">Thank you for making our journey possible</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800 hover:border-neutral-700 transition-all"
                        aria-label="Close overlay"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto max-h-[calc(85vh-88px)] px-8 py-8 space-y-12 custom-scrollbar">
                    {sponsorsByYear.map((group, gi) => {
                        const accentColor = yearAccentColors[group.year] || 'text-cyan-400';
                        return (
                            <div key={group.year} className="sponsor-year-group" style={{ animationDelay: `${gi * 100}ms` }}>
                                {/* Year Header */}
                                <div className="flex items-center gap-4 mb-6">
                                    <span className={`text-lg font-bold ${accentColor} tracking-wide`}>
                                        {group.year}
                                    </span>
                                    <div className="flex-1 h-px bg-neutral-800" />
                                    <span className="text-neutral-600 text-sm">{group.sponsors.length} sponsors</span>
                                </div>

                                {/* Sponsor Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {group.sponsors.map((sponsor, si) => (
                                        <OverlaySponsorCard key={`${group.year}-${si}`} sponsor={sponsor} index={gi * 6 + si} />
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    {/* Gratitude note */}
                    <div className="text-center py-8 border-t border-neutral-800">
                        <div className="inline-flex items-center gap-2 text-neutral-500 text-sm">
                            <Heart className="w-4 h-4 text-red-500" />
                            <span>We are grateful to all our patrons and well-wishers</span>
                            <Heart className="w-4 h-4 text-red-500" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
// --- Draggable auto-scroll marquee (RAF-based, smooth ease on hover, endless loop) ---
const DraggableMarquee = ({ children, speed = 1 }: { children: React.ReactNode; speed?: number }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const targetSpeed = useRef(speed);   // where we want to be
    const currentSpeed = useRef(speed);  // smoothly interpolated speed
    const isDragging = useRef(false);
    const startX = useRef(0);
    const scrollStart = useRef(0);
    const rafId = useRef<number | undefined>(undefined);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const tick = () => {
            // Lerp current speed toward target (0.07 = smoothing factor — lower = slower)
            currentSpeed.current += (targetSpeed.current - currentSpeed.current) * 0.07;

            if (!isDragging.current && Math.abs(currentSpeed.current) > 0.01) {
                el.scrollLeft += currentSpeed.current;
                // Endless loop — reset at 1/3 of scrollWidth (items tripled)
                const third = el.scrollWidth / 3;
                if (el.scrollLeft >= third) {
                    el.scrollLeft -= third;
                }
            }
            rafId.current = requestAnimationFrame(tick);
        };
        rafId.current = requestAnimationFrame(tick);
        return () => { if (rafId.current) cancelAnimationFrame(rafId.current); };
    }, [speed]);

    const onMouseEnter = useCallback(() => { targetSpeed.current = 0; }, []);
    const onMouseLeave = useCallback(() => {
        targetSpeed.current = speed;
        isDragging.current = false;
    }, [speed]);
    const onMouseDown = useCallback((e: React.MouseEvent) => {
        const el = containerRef.current;
        if (!el) return;
        isDragging.current = true;
        targetSpeed.current = 0;
        startX.current = e.clientX;
        scrollStart.current = el.scrollLeft;
        el.style.cursor = 'grabbing';
        e.preventDefault();
    }, []);
    const onMouseMove = useCallback((e: React.MouseEvent) => {
        const el = containerRef.current;
        if (!isDragging.current || !el) return;
        el.scrollLeft = scrollStart.current - (e.clientX - startX.current);
    }, []);
    const onMouseUp = useCallback(() => {
        const el = containerRef.current;
        isDragging.current = false;
        targetSpeed.current = speed;
        if (el) el.style.cursor = 'grab';
    }, [speed]);

    return (
        <div
            ref={containerRef}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            style={{
                overflowX: 'scroll',
                cursor: 'grab',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
            }}
            className="[&::-webkit-scrollbar]:hidden select-none"
        >
            {children}
        </div>
    );
};


// --- Main Section ---
const SponsorsSection = () => {
    const [isOverlayOpen, setIsOverlayOpen] = useState(false);
    // Triple for seamless endless loop (scrollLeft resets at 1/3 of scrollWidth)
    const marqueeItems = [...homepageSponsors, ...homepageSponsors, ...homepageSponsors];
    const tickerItems = Array(16).fill(null);

    return (
        <>
            <section className="bg-neutral-950 border-t border-neutral-900 overflow-hidden">

                {/* ── Static heading ── */}
                <div className="text-center pt-14 pb-10 px-6">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
                        Our <span className="text-cyan-400">Sponsors</span>
                    </h2>
                    <div className="h-1 w-24 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full" />
                </div>

                {/* ── Top ticker: fast-scrolling text ── */}
                <div className="overflow-hidden bg-neutral-900 border-y border-neutral-800 py-2.5">
                    <div
                        className="flex whitespace-nowrap"
                        style={{ animation: 'sp-ticker 10s linear infinite', width: 'max-content' }}
                    >
                        {tickerItems.map((_, i) => (
                            <span key={i} className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.15em] uppercase text-neutral-300 px-6">
                                <Image src="/logo.svg" alt="JUMTC" width={22} height={22} className="opacity-90" />
                                Supported by
                                <span className="text-neutral-600 mx-1">|</span>
                            </span>
                        ))}
                    </div>
                </div>

                {/* ── Logo marquee — pause on hover, drag to scroll ── */}
                <div style={{ backgroundColor: '#000', borderBottom: '2px solid #000' }}>
                    <DraggableMarquee speed={1.2}>
                        <div className="flex" style={{ width: 'max-content' }}>
                            {marqueeItems.map((sponsor, i) => (
                                <div
                                    key={i}
                                    style={{
                                        minWidth: 400,
                                        height: 220,
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        backgroundColor: '#f0f0f0',
                                        borderRight: '3.5px solid #000',
                                        flexShrink: 0,
                                    }}
                                >
                                    {sponsor.logo ? (
                                        <Image
                                            src={sponsor.logo}
                                            alt={sponsor.name}
                                            width={200}
                                            height={90}
                                            className="object-contain max-h-[90px] w-auto"
                                            draggable={false}
                                        />
                                    ) : (
                                        <span className="text-sm font-bold text-neutral-800 text-center leading-tight px-4">
                                            {sponsor.name}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </DraggableMarquee>
                </div>

                {/* ── View All button ── */}
                <div className="text-center py-8">
                    <button
                        onClick={() => setIsOverlayOpen(true)}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 text-sm font-medium hover:bg-neutral-800 hover:text-white hover:border-neutral-700 transition-all duration-300 group"
                    >
                        View All Sponsors
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </section>

            <style>{`
                @keyframes sp-ticker {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes sp-scroll {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
            `}</style>

            <SponsorsOverlay isOpen={isOverlayOpen} onClose={() => setIsOverlayOpen(false)} />
        </>
    );
};

export default SponsorsSection;
