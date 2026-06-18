'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';

export default function PromoModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    const [timeLeft, setTimeLeft] = useState<{
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
    }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        setIsMounted(true);

        const lastSeen = localStorage.getItem('promoModalLastSeen');
        const now = new Date().getTime();
        const oneDay = 24 * 60 * 60 * 1000;

        // Only show if it hasn't been seen today
        if (!lastSeen || now - parseInt(lastSeen) > oneDay) {
            const timer = setTimeout(() => {
                setIsOpen(true);
                localStorage.setItem('promoModalLastSeen', now.toString());
            }, 800);

            return () => clearTimeout(timer);
        }
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        const targetDate = new Date('2026-03-26T00:00:00').getTime();

        const updateTimer = () => {
            const now = new Date().getTime();
            const difference = targetDate - now;

            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
                    seconds: Math.floor((difference % (1000 * 60)) / 1000),
                });
            } else {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            }
        };

        updateTimer();
        const intervalId = setInterval(updateTimer, 1000);

        return () => clearInterval(intervalId);
    }, [isOpen]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsOpen(false);
            setIsClosing(false);
        }, 500); // match the fade out transition duration
    };

    if (!isMounted || !isOpen) return null;

    return (
        <div className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/60 backdrop-blur-xl transition-all duration-500 ease-in-out p-4 ${isClosing ? 'opacity-0 scale-105 pointer-events-none' : 'animate-in fade-in zoom-in duration-500'}`}>
            {/* Close Button */}
            <button
                onClick={handleClose}
                className="absolute top-4 right-4 md:top-8 md:right-8 z-10 p-3 bg-white/10 hover:bg-white/20 hover:scale-110 text-white rounded-full backdrop-blur-md transition-all duration-200 border border-white/20"
                aria-label="Close modal"
            >
                <X className="w-6 h-6 md:w-8 md:h-8" />
            </button>

            {/* Content Container */}
            <div className="w-full h-full flex flex-col items-center justify-center max-w-5xl gap-6">

                {/* Image Container (80% height relative to the viewport/container) */}
                <div className="relative w-full h-[75vh] md:h-[80vh] flex items-center justify-center">
                    <Image
                        src="/statera_2026.jpeg"
                        alt="Statera 2026 Announcement"
                        fill
                        className="object-contain"
                        priority
                    />
                </div>

                {/* Timer Section */}
                <div className="flex flex-col items-center justify-center animate-fade-in-up">
                    <h3 className="text-cyan-400 font-medium tracking-widest uppercase text-sm md:text-base mb-3">
                        Booting up in
                    </h3>
                    <div className="flex items-center gap-3 md:gap-6 text-white font-mono">
                        <div className="flex flex-col items-center">
                            <span className="text-3xl md:text-5xl font-bold">{timeLeft.days.toString().padStart(2, '0')}</span>
                            <span className="text-[10px] md:text-xs text-neutral-400 mt-1 uppercase">Days</span>
                        </div>
                        <span className="text-2xl md:text-4xl text-cyan-500 pb-4">:</span>
                        <div className="flex flex-col items-center">
                            <span className="text-3xl md:text-5xl font-bold">{timeLeft.hours.toString().padStart(2, '0')}</span>
                            <span className="text-[10px] md:text-xs text-neutral-400 mt-1 uppercase">Hours</span>
                        </div>
                        <span className="text-2xl md:text-4xl text-cyan-500 pb-4">:</span>
                        <div className="flex flex-col items-center">
                            <span className="text-3xl md:text-5xl font-bold">{timeLeft.minutes.toString().padStart(2, '0')}</span>
                            <span className="text-[10px] md:text-xs text-neutral-400 mt-1 uppercase">Mins</span>
                        </div>
                        <span className="text-2xl md:text-4xl text-cyan-500 pb-4">:</span>
                        <div className="flex flex-col items-center text-cyan-300">
                            <span className="text-3xl md:text-5xl font-bold">{timeLeft.seconds.toString().padStart(2, '0')}</span>
                            <span className="text-[10px] md:text-xs text-cyan-500 mt-1 uppercase">Secs</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
