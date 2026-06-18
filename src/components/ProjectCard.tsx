"use client";

import React from "react";
import { ArrowUpRight, Lock, Activity, Cpu, Radio } from "lucide-react";
import { Project } from "../data/projectsData";

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "In Progress": return <Activity className="w-4 h-4" />;
    case "Research Phase": return <Cpu className="w-4 h-4" />;
    case "Ongoing": return <Radio className="w-4 h-4" />;
    default: return <Lock className="w-4 h-4" />;
  }
};

const StatusColor = (status: string) => {
  switch (status) {
    case "In Progress": return "text-cyan-400 border-cyan-500/30 bg-cyan-500/10";
    case "Research Phase": return "text-purple-400 border-purple-500/30 bg-purple-500/10";
    case "Ongoing": return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    default: return "text-neutral-400 border-neutral-500/30 bg-neutral-500/10";
  }
};

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="group relative h-full bg-neutral-900/40 border border-neutral-800 hover:border-cyan-500/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.1)] flex flex-col">
      {/* Top Bar / Status */}
      <div className="px-6 py-4 border-b border-neutral-800 bg-neutral-900/50 flex items-center justify-between">
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${StatusColor(project.status)}`}>
          <StatusIcon status={project.status} />
          <span>{project.status}</span>
        </div>
        <div className="text-xs text-neutral-600 font-mono">ID: {project.id.toUpperCase()}</div>
      </div>

      <div className="p-6 flex flex-col flex-grow">
        {/* Title & Subtitle */}
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
            {project.title}
          </h3>
          <p className="text-sm text-cyan-500 font-medium uppercase tracking-wide">
            {project.subtitle}
          </p>
        </div>

        {/* Description */}
        <p className="text-neutral-400 text-sm leading-relaxed mb-8 flex-grow">
          {project.description}
        </p>

        {/* Focus Areas */}
        <div className="space-y-4">
          <div>
            <span className="text-xs text-neutral-500 uppercase tracking-wider font-bold block mb-3">Focus Areas</span>
            <div className="flex flex-wrap gap-2">
              {project.focusAreas.map((area) => (
                <span key={area} className="px-2 py-1 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 text-xs">
                  {area}
                </span>
              ))}
            </div>
          </div>

          {/* Technologies (Optional, maybe show on hover or always) */}
          <div className="pt-4 border-t border-neutral-800/50">
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-neutral-500 font-mono">
              {project.technologies.map(tech => (
                <span key={tech} className="flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-cyan-500/50"></span>
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action (Decorative mostly for "Classified" feel) */}
      <div className="px-6 py-4 bg-neutral-950/50 border-t border-neutral-800 flex items-center justify-between group-hover:bg-cyan-950/10 transition-colors">
        <span className="text-xs text-neutral-600 font-mono group-hover:text-cyan-500/70 transition-colors">
          ACCESS_LEVEL: RESTRICTED
        </span>
        <ArrowUpRight className="w-4 h-4 text-neutral-600 group-hover:text-cyan-400 transition-colors" />
      </div>
    </div>
  );
}