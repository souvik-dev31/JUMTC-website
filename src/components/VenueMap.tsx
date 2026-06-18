"use client";

import dynamic from "next/dynamic";
import { Map } from "lucide-react";

// ssr: false is the critical fix — WebGL cannot run on the server
const VenueMapCanvas = dynamic(() => import("./VenueMapCanvas"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: "100%",
        height: "420px",
        borderRadius: "12px",
        background: "#0d1117",
        border: "1px solid rgba(255,255,255,0.06)",
        display: "0flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#22d3ee",
        fontSize: 13,
        fontFamily: "monospace",
      }}
    >
      Loading 3D map…
    </div>
  ),
});

export default function VenueMap() {
  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
      <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
        <Map className="w-5 h-5 text-cyan-400" />
        Venue Map
      </h2>
      <p className="text-neutral-400 text-sm mb-4">
        Explore the event venue in 3D. Drag to rotate · Scroll to zoom · Right-click to pan.
      </p>
      <VenueMapCanvas />
    </div>
  );
}