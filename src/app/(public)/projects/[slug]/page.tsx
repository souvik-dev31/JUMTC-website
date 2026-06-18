import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TableOfContents from "@/components/TableOfContents";
import ShareButtons from "@/components/ShareButtons";
import MarkdownContent from "@/components/MarkdownContent";
import ImageCarousel from "@/components/ImageCarousel";
import type { CarouselImage } from "@/components/ImageCarousel";
import ImageGallery from "@/components/ImageGallery";
import type { GalleryImage } from "@/components/ImageGallery";
import {
  ArrowLeft,
  ChevronRight,
  Github,
  Activity,
  Cpu,
  Radio,
  Lock,
  Tag,
  Users,
  ArrowUpRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} | JUMTC Projects`,
    description: project.description,
  };
}

function extractHeadings(content: string) {
  const regex = /^(#{2,3})\s+(.+)$/gm;
  const headings: { level: number; id: string; text: string }[] = [];
  let match;

  while ((match = regex.exec(content)) !== null) {
    const text = match[2].trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    headings.push({ level: match[1].length, id, text });
  }
  return headings;
}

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
      return "text-cyan-400 border-cyan-500/20 bg-cyan-500/10";
    case "Research Phase":
      return "text-purple-400 border-purple-500/20 bg-purple-500/10";
    case "Ongoing":
      return "text-emerald-400 border-emerald-500/20 bg-emerald-500/10";
    case "Completed":
      return "text-neutral-400 border-neutral-500/20 bg-neutral-500/10";
    default:
      return "text-neutral-400 border-neutral-500/20 bg-neutral-500/10";
  }
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const project = await prisma.project.findUnique({
    where: { slug },
    include: { tags: true, images: true, contributors: true },
  });

  if (!project) {
    notFound();
  }

  const headings = project.content ? extractHeadings(project.content) : [];

  // Related projects (excluding current)
  const relatedProjects = await prisma.project.findMany({
    where: { id: { not: project.id } },
    include: { tags: true },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  const heroImage = project.images?.[0]?.url;

  // ── Collect all images for the banner carousel ──
  const bannerImages: CarouselImage[] = [];
  for (const img of project.images ?? []) {
    bannerImages.push({ url: img.url, alt: img.alt ?? project.title });
  }
  if (bannerImages.length === 0 && heroImage) {
    bannerImages.push({ url: heroImage, alt: project.title });
  }

  // ── Collect ALL images for the gallery ──
  const galleryImages: GalleryImage[] = [];
  for (const img of project.images ?? []) {
    galleryImages.push({ url: img.url, alt: img.alt ?? project.title });
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 pt-24">
      <article className="max-w-7xl mx-auto px-6">
        {/* Breadcrumb & Back */}
        <div className="flex items-center gap-2 text-sm text-neutral-500 mb-8">
          <Link
            href="/projects"
            className="hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Projects
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-cyan-400 font-medium">{project.title}</span>
        </div>

        {/* Header */}
        <header className="max-w-4xl mx-auto text-center mb-12">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider mb-6 ${statusColor(project.status)}`}
          >
            <StatusIcon status={project.status} />
            {project.status}
          </div>

          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 leading-tight">
            {project.title}
          </h1>

          {project.subtitle && (
            <p className="text-lg text-cyan-500 font-medium uppercase tracking-wide mb-4">
              {project.subtitle}
            </p>
          )}

          <p className="text-lg text-neutral-400 mb-8 max-w-2xl mx-auto">
            {project.description}
          </p>

          {/* Tags */}
          {project.tags.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
              {project.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs font-medium"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}

          {/* GitHub link */}
          {project.githubLink && (
            <div className="mt-4">
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 border border-neutral-700 text-white font-bold hover:border-cyan-500/50 transition-colors"
              >
                <Github className="w-5 h-5" /> View on GitHub{" "}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          )}
        </header>

        {/* Banner Carousel */}
        {bannerImages.length > 0 && (
          <div className="mb-16">
            <ImageCarousel images={bannerImages} title={project.title} />
          </div>
        )}

        {/* Content */}
        {project.content ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">
            {/* Sidebar */}
            <aside className="lg:col-span-3 lg:sticky lg:top-32 h-fit order-2 lg:order-1">
              <div className="flex flex-col gap-8">
                <div>
                  <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
                    Share
                  </h3>
                  <ShareButtons title={project.title} />
                </div>

                {headings.length > 0 && (
                  <TableOfContents headings={headings} />
                )}

                {/* Project details card */}
                <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-5">
                  <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
                    Details
                  </h3>
                  <div className="space-y-3 text-sm text-neutral-400">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-cyan-400" />
                      <span>Status: {project.status}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-cyan-400" />
                      <span>
                        {project.tags.length > 0
                          ? project.tags.map((t) => t.name).join(", ")
                          : "No tags"}
                      </span>
                    </div>
                    {project.contributors.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-cyan-400" />
                        <span>
                          {project.contributors.length} contributor
                          {project.contributors.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    )}
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 hover:text-cyan-400 transition-colors"
                      >
                        <Github className="w-4 h-4 text-cyan-400" />
                        <span>GitHub Repository</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content */}
            <div className="lg:col-span-8 order-1 lg:order-2">
              <div
                className="prose prose-invert prose-lg max-w-none text-neutral-300 font-sans
                  prose-headings:font-extrabold prose-headings:text-white prose-headings:scroll-mt-32 prose-headings:tracking-tight
                  prose-h2:text-4xl prose-h2:mt-20 prose-h2:mb-8 prose-h2:border-b prose-h2:border-neutral-800 prose-h2:pb-4
                  prose-h3:text-3xl prose-h3:mt-16 prose-h3:mb-6
                  prose-p:text-lg prose-p:leading-8 prose-p:mb-10 prose-p:text-neutral-300/90
                  prose-li:my-3 prose-li:leading-relaxed prose-li:text-neutral-300/90
                  prose-strong:text-white prose-strong:font-bold
                  prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:underline
                  prose-img:rounded-2xl prose-img:shadow-2xl prose-img:my-12 prose-img:border prose-img:border-neutral-800
                  prose-blockquote:border-l-4 prose-blockquote:border-cyan-500 prose-blockquote:bg-neutral-900/30 prose-blockquote:py-6 prose-blockquote:px-8 prose-blockquote:rounded-r-xl prose-blockquote:not-italic prose-blockquote:text-xl prose-blockquote:font-medium prose-blockquote:text-neutral-200 prose-blockquote:my-12"
              >
                <MarkdownContent content={project.content} />
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto text-center mb-24">
            <p className="text-neutral-500 mt-4">
              A detailed writeup for this project will be available soon.
            </p>
          </div>
        )}
      </article>

      {/* Image Gallery */}
      {galleryImages.length > 0 && (
        <ImageGallery images={galleryImages} title={project.title} />
      )}

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section className="bg-neutral-950 border-t border-neutral-900 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-white mb-10">
              More Projects
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {relatedProjects.map((proj) => (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.slug}`}
                  className="group block"
                >
                  <article className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300 p-6 h-full">
                    <div
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-3 ${statusColor(proj.status)}`}
                    >
                      <StatusIcon status={proj.status} />
                      {proj.status}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                      {proj.title}
                    </h3>
                    {proj.subtitle && (
                      <p className="text-cyan-500 text-xs uppercase tracking-wide font-medium mb-2">
                        {proj.subtitle}
                      </p>
                    )}
                    <p className="text-neutral-400 text-sm line-clamp-2 mb-4">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag.id}
                          className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 text-xs"
                        >
                          {tag.name}
                        </span>
                      ))}
                      {proj.tags.length > 3 && (
                        <span className="text-neutral-600 text-xs">
                          +{proj.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
