"use client";

import { DotLottieReact } from "@lottiefiles/dotlottie-react";

interface LottieLoaderProps {
  text?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

export default function LottieLoader({ 
  text, 
  size = "lg", 
  fullScreen = true 
}: LottieLoaderProps) {
  const sizes = {
    sm: "w-32 h-32",
    md: "w-56 h-56",
    lg: "w-72 h-72",
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Lottie Animation */}
      <div className={`${sizes[size]} relative`}>
        <DotLottieReact
          src="/Drone.lottie"
          loop
          autoplay
          speed={0.5}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      
      {/* Optional loading text */}
      {text && (
        <p className="text-neutral-400 text-sm font-medium animate-pulse">
          {text}
        </p>
      )}
      
      {/* Subtle animated dots */}
      <div className="flex gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: "300ms" }} />
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center relative overflow-hidden">
        {/* Background glow effects matching your UI */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]" />
        
        <div className="relative z-10">
          {content}
        </div>
      </main>
    );
  }

  return content;
}
