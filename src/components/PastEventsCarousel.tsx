"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, ArrowUpRight } from "lucide-react";

export type CarouselSlide = {
    id: string;
    image?: string;
    gradient?: string;
    title: string;
    description?: string;
    tag?: string;
    href?: string;
};

export const SAMPLE_SLIDES: CarouselSlide[] = [
    {
        id: "statera-1",
        image: "https://images.unsplash.com/photo-1581092335397-9583eb92d232?q=80&w=600&auto=format&fit=crop",
        title: "Statera 1.0",
        description: "Our flagship robotics workshop!",
        tag: "February 2025",
    },
    {
        id: "control-craft-2025",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=600&auto=format&fit=crop",
        title: "Control Craft 2025",
        description: "Line-following and autonomous robotics competition.",
        tag: "May 2025",
    },
    {
        id: "orientation-2026",
        image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&auto=format&fit=crop",
        title: "Orientation 2026",
        description: "Introductory session for incoming JUMTC members.",
        tag: "November 2025",
    },
];

function EventCard({ slide }: { slide: CarouselSlide }) {
    const card = (
        <div className="group relative rounded-2xl overflow-hidden bg-neutral-950 border border-white/[0.06] transition-all duration-500 hover:border-cyan-500/40 hover:shadow-[0_8px_40px_-8px_rgba(6,182,212,0.2)] hover:-translate-y-2 flex flex-col">
            {/* Image section */}
            <div className="relative w-full h-[280px] flex-shrink-0 overflow-hidden">
                {slide.image ? (
                    <Image
                        src={slide.image}
                        alt={slide.title}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/40 to-blue-900/40" />
                )}

                {/* Bottom gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

                {/* Tag badge — top-left */}
                {slide.tag && (
                    <div className="absolute top-4 left-4 z-10">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-cyan-300 bg-black/60 backdrop-blur-xl border border-cyan-500/25 shadow-lg">
                            <Calendar className="w-3 h-3" />
                            {slide.tag}
                        </span>
                    </div>
                )}

                {/* Arrow icon — top-right, visible on hover */}
                <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 translate-x-2 -translate-y-2 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-400">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500 text-white shadow-lg shadow-cyan-500/30">
                        <ArrowUpRight className="w-4 h-4" />
                    </span>
                </div>
            </div>

            {/* Text content */}
            <div className="p-5 flex-1 flex flex-col justify-center border-t border-white/[0.04]">
                <h3 className="text-lg font-bold text-white leading-snug line-clamp-2 group-hover:text-cyan-300 transition-colors duration-300">
                    {slide.title}
                </h3>
                {slide.description && (
                    <p className="mt-2.5 text-sm text-neutral-400 leading-relaxed line-clamp-2 group-hover:text-neutral-300 transition-colors duration-300">
                        {slide.description}
                    </p>
                )}
            </div>

            {/* Bottom accent bar */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-500/0 to-transparent group-hover:via-cyan-500/60 transition-all duration-500" />
        </div>
    );

    if (slide.href) {
        return (
            <Link href={slide.href} className="no-underline">
                {card}
            </Link>
        );
    }

    return card;
}

interface PastEventsCardsProps {
    slides?: CarouselSlide[];
}

export default function PastEventsCarousel({ slides = SAMPLE_SLIDES }: PastEventsCardsProps) {
    const displaySlides = slides.length > 0 ? slides : SAMPLE_SLIDES;

    return (
        <section className="mt-14">
            {/* Section heading */}
            <div className="text-center mb-10">
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
                    Past <span className="text-cyan-400">Events</span>
                </h2>
                <div className="h-1 w-24 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full mb-5" />
                <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
                    A look back at our competitions, workshops, and hands-on sessions that shaped our community.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
                {displaySlides.map((slide) => (
                    <EventCard key={slide.id} slide={slide} />
                ))}
            </div>
        </section>
    );
}
