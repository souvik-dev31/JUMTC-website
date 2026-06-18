
import React from 'react';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import SocialMediaCarousel from '@/components/SocialMediaCarousel';
import UpcomingEvents from '@/components/UpcomingEvents';
import type { EventItem } from '@/components/UpcomingEvents';
import SplashScreen from '@/components/SplashScreen';

export const dynamic = "force-dynamic";

// import Link from 'next/link'; // <--- UNCOMMENT THIS IN YOUR REAL NEXT.JS APP
import {
  ArrowRight,
  Cpu,
  Trophy,
  Users,
  Calendar,
  Bot,
  ChevronRight,
  CircuitBoard,
  Rocket,
  Zap,
  Gamepad2,
  RefreshCw,
  Code,
  Wrench,
  GraduationCap,
  Lightbulb,
  Instagram,
  Linkedin,
  Youtube,
  ExternalLink,
  Heart,
  MessageCircle,
  Mail
} from 'lucide-react';
import Footer from '@/components/Footer';
import TypewriterText from '@/components/TypewriterText';
import SponsorsSection from '@/components/SponsorsSection';
import PromoModal from '@/components/PromoModal';
import HeroCountdown from '@/components/HeroCountdown';


// --- Temporary Link Component for Preview ---
const Link = ({ href, children, className }: { href: string, children: React.ReactNode, className?: string }) => (
  <a href={href} className={className}>{children}</a>
);

// --- Utility Components ---

const SectionTitle = ({ title, highlight }: { title: string, highlight: string }) => (
  <div className="text-center mb-16">
    <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
      {title} <span className="text-cyan-400">{highlight}</span>
    </h2>
    <div className="h-1 w-24 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full"></div>
  </div>
);

const Card = ({ title, description, icon: Icon, tag, date, imageGradient, image, link }: any) => (
  <div className="group relative bg-neutral-900/50 border border-neutral-800 hover:border-cyan-500/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.15)] flex flex-col h-full">
    <div className={`h-48 w-full ${imageGradient} relative overflow-hidden`}>
      {image ? (
        <Image
          src={image}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300" />
      )}
      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 z-10">
        <span className="text-xs font-medium text-cyan-300 uppercase tracking-wider">{tag}</span>
      </div>
    </div>
    <div className="p-6 flex flex-col flex-grow">
      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
        {title}
      </h3>
      <p className="text-neutral-400 text-sm leading-relaxed mb-6 flex-grow">
        {description}
      </p>
      <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
        {date && (
          <div className="flex items-center text-neutral-500 text-xs">
            <Calendar className="w-3 h-3 mr-2" />
            {date}
          </div>
        )}
        {!date && <div />}
        <Link href={link || "/blogs"} className="flex items-center text-cyan-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
          Learn More <ArrowRight className="w-4 h-4 ml-1" />
        </Link>
      </div>
    </div>
  </div>
);

// --- Main Page Components ---

const Hero = () => (
  <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
    <div className="absolute inset-0 bg-[#0a0a0a]">
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      </div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]"></div>
    </div>

    <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/80 border border-neutral-800 mb-8 backdrop-blur-sm animate-fade-in-up">
        <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
        <span className="text-xs text-cyan-400 font-medium tracking-wide uppercase">Innovating Since 2023</span>
        {/* <span className="text-xs text-cyan-400 font-medium tracking-wide uppercase">Testing the staging environment</span> */}
      </div>

      <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight tracking-tight">
        Where <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Mechanics</span> Meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Intelligence</span>
      </h1>

      {/* <p className="text-lg md:text-xl text-neutral-400 mb-10 max-w-2xl mx-auto leading-relaxed">
        Discover. Create. Revolutionize.
      </p> */}

      {/* <p className="text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed font-mono">
        <span className="inline-block text-cyan-400 font-bold text-2xl md:text-4xl tracking-tight">
          Discover
        </span>
        <span className="text-cyan-400 text-2xl md:text-4xl">.</span>
        {' '}
        <span className="inline-block text-purple-400 font-bold text-2xl md:text-4xl tracking-tight">
          Create
        </span>
        <span className="text-purple-400 text-2xl md:text-4xl">.</span>
        {' '}
        <span className="inline-block text-orange-400 font-bold text-2xl md:text-4xl tracking-tight">
          Revolutionize
        </span>
        <span className="text-orange-400 text-2xl md:text-4xl">.</span>
      </p> */}
      <TypewriterText />


      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link href="/projects" className="px-8 py-4 rounded-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold text-lg shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-105 transition-all duration-300 flex items-center gap-2">
          Explore Projects <Rocket className="w-5 h-5" />
        </Link>
        <Link href="/events" className="px-8 py-4 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 font-bold text-lg hover:bg-neutral-800 hover:text-white hover:border-neutral-700 transition-all duration-300">
          View Workshops
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 border-t border-neutral-800 pt-10">
        {[
          { label: "Active Members", value: "100+" },
          { label: "Workshops Hosted", value: "3+" },
          { label: "Awards Won", value: "25+" },
          { label: "Years Running", value: "3" },
        ].map((stat, i) => (
          <div key={i} className="flex flex-col">
            <span className="text-3xl font-bold text-white">{stat.value}</span>
            <span className="text-sm text-neutral-500 uppercase tracking-wider mt-1">{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Competitions = () => {
  const competitions = [
    {
      "title": "ISRO National Rover Challenge 2023",
      "description": "Team OBSERACT battled 300+ teams across India, navigating harsh terrains, executing autonomous tasks, and demonstrating top-tier robotics engineering — finishing an outstanding 5th nationally.",
      "tag": "National Achievement",
      "icon": "Rocket",
      "gradient": "bg-gradient-to-br from-orange-900 to-red-900",
      "image": "/images/achievements/isro.jpg",
      "link": "/blogs/isro-rover-2023"
    },
    {
      "title": "SRIJAN Techfest Robotics Arena",
      "description": "Intense 3-day competitions at JU’s annual techfest — featuring rover battles, robotic arms challenges, problem-solving rounds, and mechanical endurance tests. A complete showcase of JUMTC engineering.",
      "tag": "Robotics Competitions",
      "icon": "CircuitBoard",
      "gradient": "bg-gradient-to-br from-green-900 to-emerald-900",
      "image": "/images/achievements/workshop.jpg",
      "link": "/blogs/srijan-robotics-arena"
    },
    {
      "title": "Statera Balance Bot Workshop",
      "description": "A two-day workshop with 150+ participants building self-balancing robots from scratch. Controlled chaos, stability engineering, and hands-on learning in mechatronics.",
      "tag": "Workshop",
      "icon": "Bot",
      "gradient": "bg-gradient-to-br from-purple-900 to-indigo-900",
      "image": "/images/achievements/statera.jpg",
      "link": "/blogs/statera-workshop"
    }];

  return (
    <section className="py-24 bg-[#0a0a0a] relative">
      <div className="max-w-7xl mx-auto px-6">
        <SectionTitle title="Our" highlight="Achievements" />

        <div className="grid md:grid-cols-3 gap-8">
          {competitions.map((comp, idx) => (
            <Card
              key={idx}
              title={comp.title}
              description={comp.description}
              tag={comp.tag}
              icon={comp.icon}
              imageGradient={comp.gradient}
              image={comp.image}
              link={comp.link}
            />
          ))}
        </div>
      </div>
    </section>
  );
};


const WhatWeDo = () => {
  const activities = [
    {
      icon: Code,
      title: "Software Development",
      description: "Building intelligent systems with ROS, computer vision, machine learning, and embedded programming for autonomous robotics.",
    },
    {
      icon: CircuitBoard,
      title: "Electronics Design",
      description: "Custom PCB design, circuit prototyping, sensor integration, and power management systems for complex robotic platforms.",
    },
    {
      icon: Wrench,
      title: "Mechanical Engineering",
      description: "CAD modeling, fabrication, structural analysis, and precision manufacturing for durable and efficient robot chassis.",
    },
    {
      icon: GraduationCap,
      title: "Workshops & Training",
      description: "Hands-on sessions teaching Arduino, robotics fundamentals, PCB design, 3D printing, and advanced mechatronics topics.",
    },
    {
      icon: Trophy,
      title: "Competitions",
      description: "Participating in national robotics challenges like ISRO Rover Challenge, ABU Robocon, and organizing our own events.",
    },
    {
      icon: Lightbulb,
      title: "Innovation Projects",
      description: "Research-driven projects in autonomous navigation, swarm robotics, AI integration, and industrial automation solutions.",
    }
  ];

  return (
    <section className="py-24 bg-neutral-950 relative border-t border-neutral-900">
      <div className="max-w-7xl mx-auto px-6">
        <SectionTitle title="What We" highlight="Do" />

        <p className="text-center text-neutral-400 text-lg max-w-3xl mx-auto mb-16">
          From concept to competition, we cover every aspect of mechatronics. Our multidisciplinary approach combines software, electronics, and mechanical engineering to create cutting-edge robotic solutions.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map((activity, idx) => (
            <div
              key={idx}
              className="group relative bg-neutral-900/50 border border-neutral-800 hover:border-cyan-500/50 rounded-2xl p-8 transition-all duration-300 hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.15)]"
            >
              <div className="mb-8 group-hover:-translate-y-2 transition-transform duration-300">
                <activity.icon className="w-10 h-10 text-neutral-400 group-hover:text-cyan-400 transition-colors" strokeWidth={1.5} />
              </div>

              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                {activity.title}
              </h3>

              <p className="text-neutral-400 text-sm leading-relaxed">
                {activity.description}
              </p>

              {/* Decorative corner accent */}
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-cyan-500/0 group-hover:border-cyan-500/50 transition-colors duration-300 rounded-tr-xl"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const UpcomingEventsSection = async () => {
  let upcomingEvents: EventItem[] = [];
  try {
    const events = await prisma.event.findMany({
      where: { status: { in: ["UPCOMING", "ONGOING"] } },
      orderBy: { date: "asc" },
      include: { images: true },
    });

    upcomingEvents = events.map((ev) => ({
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
  } catch (e) {
    // DB may not be available in dev
  }

  if (upcomingEvents.length === 0) return null;

  return (
    <section className="py-24 bg-neutral-950 relative border-t border-neutral-900">
      <div className="max-w-7xl mx-auto px-6">
        {/* <SectionTitle title="Upcoming" highlight="Events" /> */}
        <UpcomingEvents items={upcomingEvents} />
      </div>
    </section>
  );
};

const SocialMediaSection = async () => {
  let socialPosts: any[] = [];
  try {
    socialPosts = await prisma.socialPost.findMany({
      where: { published: true },
      orderBy: { order: 'asc' }
    });
  } catch (e) {
    // DB may not be available in dev
  }

  return (
    <section className="py-24 bg-[#0a0a0a] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <SectionTitle title="Follow Our" highlight="Journey" />

        <p className="text-center text-neutral-400 text-lg max-w-3xl mx-auto mb-16">
          Stay connected with our latest projects, workshop updates, and behind-the-scenes content across all platforms.
        </p>

        <SocialMediaCarousel posts={socialPosts} />


      </div>
    </section>
  );
};

export default async function HomePage() {
  return (
    <SplashScreen duration={3000}>
      <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
        {/* <PromoModal /> */}
        {/* <Navbar /> */}
        <main>
          <Hero />
          {/* <GameSection /> */}
          <UpcomingEventsSection />
          <WhatWeDo />
          <Competitions />
          {/* <Workshops /> */}
          <SocialMediaSection />
          <SponsorsSection />
        </main>
      </div>
    </SplashScreen>
  );
}
