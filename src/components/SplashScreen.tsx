"use client";

import { useState, useEffect } from "react";
import LottieLoader from "./LottieLoader";

interface SplashScreenProps {
  children: React.ReactNode;
  duration?: number; // Duration in milliseconds
}

export default function SplashScreen({ 
  children, 
  duration = 3000 
}: SplashScreenProps) {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Check if this is the first visit in this session
    const hasVisited = sessionStorage.getItem("splashShown");
    
    if (hasVisited) {
      setShowSplash(false);
      return;
    }

    // Start fade out animation before hiding
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, duration - 500); // Start fade 500ms before hiding

    // Hide splash screen after duration
    const hideTimer = setTimeout(() => {
      setShowSplash(false);
      sessionStorage.setItem("splashShown", "true");
    }, duration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [duration]);

  if (showSplash) {
    return (
      <div 
        className={`fixed inset-0 z-[9999] transition-opacity duration-500 ${
          fadeOut ? "opacity-0" : "opacity-100"
        }`}
      >
        <LottieLoader text="Welcome to JUMTC" fullScreen />
      </div>
    );
  }

  return <>{children}</>;
}
