import React from "react";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import {
  Activity,
  Cpu,
  Radio,
  Lock,
  Github,
  ArrowUpRight,
} from "lucide-react";

export const metadata = {
  title: "Projects | Mechatronics Club",
  description:
    "Current initiatives pushing the boundaries of autonomy, robotics, and systems engineering.",
};

export const dynamic = "force-dynamic";

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "In Progress":
      return <Activity className="w-4 h-4" />;
    case "Research Phase":
      return <Cpu className="w-4 h-4" />;
    case "Ongoing":
      return <Radio className="w-4 h-4" />;
    default:
      return <Lock className="w-4 h-4" />;
  }
};

const statusColor = (status: string) => {
  switch (status) {
    case "In Progress":
      return "text-cyan-400 border-cyan-500/30 bg-cyan-500/10";
    case "Research Phase":
      return "text-purple-400 border-purple-500/30 bg-purple-500/10";
    case "Ongoing":
      return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    case "Completed":
      return "text-neutral-400 border-neutral-500/30 bg-neutral-500/10";
    default:
      return "text-neutral-400 border-neutral-500/30 bg-neutral-500/10";
  }
};

const dotColor = (status: string) => {
  switch (status) {
    case "In Progress":
      return "bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.6)]";
    case "Research Phase":
      return "bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.6)]";
    case "Ongoing":
      return "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]";
    case "Completed":
      return "bg-neutral-500";
    default:
      return "bg-neutral-600";
  }
};

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    include: { tags: true, images: true },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return (
    <main className="min-h-screen bg-[#0a0a0a] pt-24">
      <section className="max-w-5xl mx-auto px-6 pb-20">
        {/* Header */}
        <header className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/80 border border-neutral-800 mb-6 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
            <span className="text-xs text-purple-400 font-medium tracking-wide uppercase">
              Active Development
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Innovation{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-500">
              Pipeline
            </span>
          </h1>
          <p className="text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Current initiatives pushing the boundaries of autonomy, robotics,
            and systems engineering.
          </p>
        </header>

        {/* Vertical Timeline */}
        <div className="relative">
          {/* Central line */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-500/50 via-purple-500/30 to-transparent md:-translate-x-px" />

          <div className="space-y-16 md:space-y-20">
            {projects.map((project, index) => {
              const isLeft = index % 2 === 0;
              const heroImage = project.images?.[0]?.url;

              return (
                <div key={project.id} className="relative group">
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-6 md:left-1/2 top-8 w-4 h-4 rounded-full border-2 border-[#0a0a0a] z-10 -translate-x-1/2 transition-all duration-300 group-hover:scale-125 ${dotColor(project.status)}`}
                  />

                  {/* Connector line (desktop) */}
                  <div
                    className={`hidden md:block absolute top-[38px] w-8 h-px bg-neutral-800 group-hover:bg-cyan-500/30 transition-colors ${
                      isLeft
                        ? "right-1/2 mr-[8px]"
                        : "left-1/2 ml-[8px]"
                    }`}
                  />

                  {/* Card */}
                  <div
                    className={`ml-14 md:ml-0 md:w-[calc(50%-40px)] ${
                      isLeft ? "md:mr-auto" : "md:ml-auto"
                    }`}
                  >
                    <Link
                      href={`/projects/${project.slug}`}
                      className="block"
                    >
                      <div className="bg-neutral-900/40 border border-neutral-800 hover:border-cyan-500/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_-10px_rgba(6,182,212,0.15)]">
                        {/* Hero image */}
                        {heroImage && (
                          <div className="relative w-full aspect-video overflow-hidden">
                            <Image
                              src={heroImage}
                              alt={project.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent opacity-80" />
                          </div>
                        )}

                        <div className="p-6">
                          {/* Status badge & date */}
                          <div className="flex items-center justify-between mb-4">
                            <div
                              className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${statusColor(project.status)}`}
                            >
                              <StatusIcon status={project.status} />
                              <span>{project.status}</span>
                            </div>
                            <span className="text-xs text-neutral-600 font-mono">
                              {(project.date || project.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </div>

                          {/* Title & subtitle */}
                          <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-cyan-400 transition-colors">
                            {project.title}
                          </h3>
                          {project.subtitle && (
                            <p className="text-sm text-cyan-500 font-medium uppercase tracking-wide mb-3">
                              {project.subtitle}
                            </p>
                          )}

                          {/* Description */}
                          <p className="text-neutral-400 text-sm leading-relaxed mb-5 line-clamp-3">
                            {project.description}
                          </p>

                          {/* Tags */}
                          {project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {project.tags.map((tag) => (
                                <span
                                  key={tag.id}
                                  className="px-2 py-1 rounded bg-neutral-800 border border-neutral-700 text-neutral-300 text-xs"
                                >
                                  {tag.name}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
                            {project.githubLink ? (
                              <span className="flex items-center gap-1 text-xs text-neutral-500">
                                <Github className="w-3.5 h-3.5" /> Source
                              </span>
                            ) : (
                              <span className="text-xs text-neutral-600 font-mono">
                                CLASSIFIED
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-xs text-neutral-500 group-hover:text-cyan-400 transition-colors">
                              Read more
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Timeline end marker */}
          {projects.length > 0 && (
            <div className="flex justify-start md:justify-center mt-12">
              <div className="ml-[18px] md:ml-0 w-3 h-3 rounded-full bg-neutral-800 border border-neutral-700" />
            </div>
          )}
        </div>

        {/* Empty state */}
        {projects.length === 0 && (
          <div className="text-center py-20">
            <p className="text-neutral-500 text-lg">
              Projects will appear here soon. Stay tuned!
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
