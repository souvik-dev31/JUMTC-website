// src/app/events/page.tsx
import React from "react";
import UpcomingEvents from "@/components/UpcomingEvents";
import type { EventItem } from "@/components/UpcomingEvents";
import PastEventsCarousel from "@/components/PastEventsCarousel";
import type { CarouselSlide } from "@/components/PastEventsCarousel";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Events & Workshops | Mechatronics Club",
  description: "Join us for competitions, workshops, and hands-on learning sessions.",
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  let events: Awaited<ReturnType<typeof prisma.event.findMany<{ include: { images: true } }>>> = [];
  try {
    events = await prisma.event.findMany({
      orderBy: { date: "desc" },
      include: { images: true },
    });
  } catch (err) {
    console.warn("[EventsPage] Could not reach database, showing fallback data:", err);
  }

  const upcomingEvents: EventItem[] = events
    .filter((ev) => ev.status === "UPCOMING" || ev.status === "ONGOING")
    .map((ev) => ({
      id: ev.id,
      title: ev.title,
      slug: ev.slug,
      description: ev.description,
      date: ev.date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      rawDate: ev.date.toISOString(),
      location: ev.location ?? undefined,
      poster: ev.images?.[0]?.url ?? undefined,
      status: ev.status === "UPCOMING" ? "Upcoming" : "Registration Open",
      href: ev.link ?? `/events/${ev.slug}`,
    }));

  // Build cards from past events — use first DB image if available, else gradient fallback
  const carouselSlides: CarouselSlide[] = events
    .filter((ev) => ev.status === "PAST")
    .map((ev, i) => ({
      id: ev.id,
      image: ev.images?.[0]?.url ?? undefined,   // ← real image from DB
      gradient: [
        "from-cyan-900/60 to-blue-900/60",
        "from-purple-900/60 to-pink-900/60",
        "from-neutral-800/80 to-neutral-900/80",
        "from-teal-900/60 to-emerald-900/60",
      ][i % 4],
      title: ev.title,
      description: ev.note ?? ev.description ?? undefined,
      tag: ev.date.toLocaleDateString("en-US", { year: "numeric", month: "long" }),
      href: ev.link ?? `/events/${ev.slug}`,
    }));

  return (
    <main className="pt-20">
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 24px 64px" }}>
        <header className="hidden md:block" style={{ textAlign: "center", marginBottom: 28 }}>
          <h1 style={{ margin: 0, fontSize: "2.5rem", fontWeight: 800 }}>
            <span style={{ color: "#12c8e6" }}>Events</span> & Workshops
          </h1>
          <p style={{ marginTop: 12, color: "rgba(255,255,255,0.65)", maxWidth: 800, marginLeft: "auto", marginRight: "auto" }}>
            Join us for exciting competitions, learning sessions, and hands-on workshops.
          </p>
        </header>

        {/* Upcoming events (client component) */}
        <UpcomingEvents items={upcomingEvents} />

        {/* Past events carousel (auto-slides every 3s) */}
        <PastEventsCarousel slides={carouselSlides.length > 0 ? carouselSlides : undefined} />
      </section>
    </main>
  );
}