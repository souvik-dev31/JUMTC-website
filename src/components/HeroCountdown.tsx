'use client';

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

export default function HeroCountdown() {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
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
    }, []);

    return (
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-8 w-full min-h-[85vh] flex flex-col justify-center font-[family-name:var(--font-space-mono)]">

            {/* Top Meta Bar */}
            <div className="w-full flex items-center pb-4 mb-8 border-b border-white/20 text-xs md:text-sm tracking-widest text-neutral-400 lowercase">
                <span>get ready to do some engineering 👾</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                {/* Left Typography Column */}
                <div className="lg:col-span-7 flex flex-col justify-between h-full">
                    <div>
                        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white leading-[0.85] tracking-tighter uppercase mb-4">
                            Statera
                            <br />
                            <span className="text-cyan-400">2.0</span>
                        </h1>

                        <div className="flex flex-col gap-4 max-w-sm mb-8 relative">
                            <div className="absolute -left-6 top-0 bottom-0 w-1 bg-cyan-500 rounded-full hidden md:block" />
                            <h2 className="text-xl md:text-2xl font-bold text-white uppercase tracking-tight">
                                Robitics and Mechatronics Workshop
                            </h2>
                            <div className="w-24 h-[1px] bg-neutral-600" />
                            <p className="text-sm md:text-base text-neutral-400 font-medium tracking-wide">
                                Infinite<br />Innovation
                            </p>
                        </div>
                    </div>

                    {/* Animated Blob/Pattern Placeholder - Visible clearly on mobile, offset on desktop */}
                    <div className="mt-8 lg:absolute lg:top-1/4 lg:right-0 lg:w-1/2 lg:-z-10 opacity-60 pointer-events-none">
                        {/* If user provides a 3D blob, we put it here. For now, a CSS representation */}
                        <div className="w-full aspect-square max-w-lg mx-auto bg-gradient-to-tr from-cyan-600/30 to-blue-600/30 rounded-full blur-3xl animate-pulse delay-150" />
                    </div>
                </div>

                {/* Right Info & Countdown Column */}
                <div className="lg:col-span-5 flex flex-col justify-end lg:pl-12 lg:border-l lg:border-white/10 h-full mt-8 lg:mt-0">

                    <div className="mb-8">
                        <p className="text-neutral-400 text-sm md:text-base leading-relaxed font-light mb-6 pr-4">
                            "Statera 2.0" is a hands-on robotics workshop celebrating engineering creativity, where participants will build, learn, and innovate together.
                        </p>

                        <div className="inline-block border border-white/20 rounded-full px-6 py-2 text-xs font-bold tracking-widest text-white uppercase hover:bg-white hover:text-black transition-colors duration-300 cursor-pointer">
                            Registration Soon <ArrowRight className="inline w-3 h-3 ml-2" />
                        </div>
                    </div>

                    <div className="flex flex-col space-y-2">

                        {/* Massive Date Block */}
                        <div className="flex items-baseline gap-4 mb-2">
                            <span className="text-6xl md:text-8xl font-black text-white tracking-tighter">26-27</span>
                        </div>
                        <div className="text-5xl md:text-7xl font-black text-cyan-400 tracking-tighter uppercase leading-none">
                            MARCH
                        </div>
                        <div className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase mb-4">
                            2026
                        </div>

                        <div className="text-xs md:text-sm font-bold tracking-widest text-neutral-400 uppercase">
                            Jadavpur University,<br />Kolkata (India)
                        </div>

                        {/* The Countdown embedded seamlessly */}
                        <div className="pt-8 mt-8 border-t border-white/10 flex items-center gap-6 text-white font-mono">
                            {isMounted && (
                                <>
                                    <div className="flex flex-col">
                                        <span className="text-3xl md:text-5xl font-bold">{timeLeft.days.toString().padStart(2, '0')}</span>
                                        <span className="text-[10px] text-neutral-500 mt-1 uppercase tracking-widest">Days</span>
                                    </div>
                                    <span className="text-2xl text-neutral-700">:</span>
                                    <div className="flex flex-col">
                                        <span className="text-3xl md:text-5xl font-bold">{timeLeft.hours.toString().padStart(2, '0')}</span>
                                        <span className="text-[10px] text-neutral-500 mt-1 uppercase tracking-widest">Hrs</span>
                                    </div>
                                    <span className="text-2xl text-neutral-700">:</span>
                                    <div className="flex flex-col">
                                        <span className="text-3xl md:text-5xl font-bold">{timeLeft.minutes.toString().padStart(2, '0')}</span>
                                        <span className="text-[10px] text-neutral-500 mt-1 uppercase tracking-widest">Min</span>
                                    </div>
                                    <span className="text-2xl text-cyan-800/50">:</span>
                                    <div className="flex flex-col">
                                        <span className="text-3xl md:text-5xl font-bold text-cyan-400">{timeLeft.seconds.toString().padStart(2, '0')}</span>
                                        <span className="text-[10px] text-cyan-500/70 mt-1 uppercase tracking-widest">Sec</span>
                                    </div>
                                </>
                            )}
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}
