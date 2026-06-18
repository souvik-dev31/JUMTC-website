import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import TableOfContents from "@/components/TableOfContents";
import ShareButtons from "@/components/ShareButtons";
import MarkdownContent from "@/components/MarkdownContent";
import ImageCarousel from "@/components/ImageCarousel";
import type { CarouselImage } from "@/components/ImageCarousel";
import ImageGallery from "@/components/ImageGallery";
import type { GalleryImage } from "@/components/ImageGallery";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  ChevronRight,
  ExternalLink,
  Lock,
  CheckCircle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug } });

  if (!event) {
    return { title: "Event Not Found" };
  }

  return {
    title: `${event.title} | JUMTC Events`,
    description: event.description,
  };
}

// Helper to extract headings from Markdown content
function extractHeadings(content: string) {
  const regex = /^(#{2,3})\s+(.+)$/gm;
  const headings: { level: number; id: string; text: string }[] = [];
  let match;

  while ((match = regex.exec(content)) !== null) {
    const text = match[2].trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    headings.push({
      level: match[1].length,
      id,
      text,
    });
  }
  return headings;
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await (prisma as any).event.findUnique({
    where: { slug },
    include: {
      images: true,
    },
  });

  if (!event) {
    notFound();
  }

  // Determine registration status for pipeline events
  let registrationStatus: 'not-signed-in' | 'registered' | 'not-registered' | null = null;
  if (event.hasRegistration) {
    const { userId } = await auth();
    if (!userId) {
      registrationStatus = 'not-signed-in';
    } else {
      const participant = await (prisma as any).eventParticipant.findFirst({
        where: { clerkId: userId, eventId: event.id },
        select: { id: true },
      });
      registrationStatus = participant ? 'registered' : 'not-registered';
    }
  }

  const headings = event.content ? extractHeadings(event.content) : [];

  // Related events (same status, excluding current)
  const relatedEvents = await prisma.event.findMany({
    where: { id: { not: event.id } },
    orderBy: { date: "desc" },
    take: 3,
  });

  const formattedDate = event.date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const statusLabel =
    event.status === "UPCOMING"
      ? "Upcoming"
      : event.status === "ONGOING"
        ? "Ongoing"
        : "Past";

  const statusColor =
    event.status === "PAST"
      ? "bg-neutral-700/50 text-neutral-300 border-neutral-600"
      : "bg-cyan-500/10 border-cyan-500/20 text-cyan-400";

  const heroImage = event.images?.[0]?.url;

  // ── Collect all images for the banner carousel ──
  const bannerImages: CarouselImage[] = [];
  if (event.coverImage) bannerImages.push({ url: event.coverImage, alt: `${event.title} – Cover` });
  if (event.posterImage) bannerImages.push({ url: event.posterImage, alt: `${event.title} – Poster` });
  for (const img of event.images ?? []) {
    // avoid duplicates if coverImage/posterImage is already in the images relation
    if (img.url !== event.coverImage && img.url !== event.posterImage) {
      bannerImages.push({ url: img.url, alt: img.alt ?? event.title });
    }
  }
  // fallback: if nothing else, use heroImage
  if (bannerImages.length === 0 && heroImage) {
    bannerImages.push({ url: heroImage, alt: event.title });
  }

  // ── Collect ALL images for the gallery (including cover + poster) ──
  const galleryImages: GalleryImage[] = [];
  if (event.coverImage) galleryImages.push({ url: event.coverImage, alt: `${event.title} – Cover`, label: "Cover" });
  if (event.posterImage) galleryImages.push({ url: event.posterImage, alt: `${event.title} – Poster`, label: "Poster" });
  for (const img of event.images ?? []) {
    if (img.url !== event.coverImage && img.url !== event.posterImage) {
      galleryImages.push({ url: img.url, alt: img.alt ?? event.title });
    }
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-neutral-200 pt-24">
      <article className="max-w-7xl mx-auto px-6">
        {/* Breadcrumb & Back */}
        <div className="flex items-center gap-2 text-sm text-neutral-500 mb-8">
          <Link
            href="/events"
            className="hover:text-cyan-400 transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Events
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-cyan-400 font-medium">{event.title}</span>
        </div>

        {/* Header */}
        <header className="max-w-4xl mx-auto text-center mb-12">
          <div
            className={`inline-block px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider mb-6 ${statusColor}`}
          >
            {statusLabel}
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
            {event.title}
          </h1>

          <p className="text-lg text-neutral-400 mb-8 max-w-2xl mx-auto">
            {event.description}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-neutral-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>{event.location}</span>
            </div>
          </div>

          {/* Registration pipeline CTA */}
          {event.hasRegistration && (
            <div className="mt-8">
              <div className="inline-block bg-neutral-900/80 border border-neutral-700 rounded-2xl px-8 py-6 text-center">
                {!event.registrationOpen ? (
                  <div className="flex items-center gap-2 px-6 py-3 bg-neutral-700/50 border border-neutral-600 rounded-xl text-neutral-400 font-semibold">
                    <Lock className="w-4 h-4" />
                    Registration Closed
                  </div>
                ) : registrationStatus === 'not-signed-in' ? (
                  <Link
                    href={`/events/${slug}/sign-in`}
                    className="inline-flex items-center gap-2 px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-colors"
                  >
                    Register Now
                  </Link>
                ) : registrationStatus === 'not-registered' ? (
                  <Link
                    href={`/events/${slug}/register`}
                    className="inline-flex items-center gap-2 px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-colors"
                  >
                    Complete Registration
                  </Link>
                ) : registrationStatus === 'registered' ? (
                  <Link
                    href={`/events/${slug}/dashboard`}
                    className="inline-flex items-center gap-2 px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Go to Dashboard
                  </Link>
                ) : null}
              </div>
            </div>
          )}

          {/* External link (non-pipeline events) */}
          {!event.hasRegistration && event.link && event.status !== "PAST" && (
            <div className="mt-8">
              <a
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 text-white font-bold hover:bg-cyan-600 transition-colors"
              >
                Register Now <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </header>

        {/* Banner Carousel */}
        {bannerImages.length > 0 && (
          <div className="mb-16">
            <ImageCarousel images={bannerImages} title={event.title} />
          </div>
        )}

        {/* Content */}
        {event.content ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">
            {/* Sidebar */}
            <aside className="lg:col-span-3 lg:sticky lg:top-32 h-fit order-2 lg:order-1">
              <div className="flex flex-col gap-8">
                <div>
                  <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
                    Share
                  </h3>
                  <ShareButtons title={event.title} />
                </div>

                {headings.length > 0 && (
                  <TableOfContents headings={headings} />
                )}

                {/* Event details card */}
                <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-5">
                  <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
                    Details
                  </h3>
                  <div className="space-y-3 text-sm text-neutral-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-cyan-400" />
                      <span>{formattedDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-cyan-400" />
                      <span>{event.location}</span>
                    </div>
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
                <MarkdownContent content={event.content} />
              </div>
            </div>
          </div>
        ) : (
          /* No writeup yet — just show the note if any */
          <div className="max-w-3xl mx-auto text-center mb-24">
            {event.note && (
              <p className="text-neutral-400 text-lg italic">{event.note}</p>
            )}
            <p className="text-neutral-500 mt-4">
              A detailed writeup for this event will be available soon.
            </p>
          </div>
        )}
      </article>

      {/* Image Gallery */}
      {galleryImages.length > 0 && (
        <ImageGallery images={galleryImages} title={event.title} />
      )}

      {/* Related Events */}
      {relatedEvents.length > 0 && (
        <section className="bg-neutral-950 border-t border-neutral-900 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-white mb-10">
              More Events
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {relatedEvents.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/events/${ev.slug}`}
                  className="group block"
                >
                  <article className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300 p-6 h-full">
                    <div
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-3 ${
                        ev.status === "PAST"
                          ? "bg-neutral-700/50 text-neutral-400"
                          : "bg-cyan-500/10 text-cyan-400"
                      }`}
                    >
                      {ev.status === "UPCOMING"
                        ? "Upcoming"
                        : ev.status === "ONGOING"
                          ? "Ongoing"
                          : "Past"}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                      {ev.title}
                    </h3>
                    <p className="text-neutral-400 text-sm line-clamp-2 mb-4">
                      {ev.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-neutral-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {ev.date.toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {ev.location}
                      </span>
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
