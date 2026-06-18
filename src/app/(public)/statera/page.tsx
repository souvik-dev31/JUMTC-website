// src/app/(public)/statera/page.tsx
// Landing / info page that links to register & login
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StateraLanding() {
  const settings = await (prisma as any).stateraSetting.findUnique({
    where: { id: "statera" },
  });
  const registrationOpen = settings?.registrationOpen ?? true;
  return (
    <main className="min-h-screen bg-[#0a0a0a] pt-20">
      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center px-6 py-20 text-center overflow-hidden">
        {/* Glow blobs */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-[120px]" />

        <div className="relative z-10 max-w-3xl mx-auto">
          <Image
            src="/logo.svg"
            alt="JUMTC Logo"
            width={80}
            height={80}
            className="mx-auto mb-6 opacity-80"
          />
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
            <span className="text-cyan-400">Statera</span>{" "}
            <span className="text-white">2.0</span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-neutral-400 max-w-xl mx-auto">
            The flagship mechatronics workshop by JU Mechatronics Club.
            Two days of hands-on building, team challenges, and innovation.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            {registrationOpen ? (
              <Link
                href="/statera/sign-up"
                className="px-8 py-3.5 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl transition-all duration-200 text-lg shadow-lg shadow-cyan-500/20"
              >
                Register Now
              </Link>
            ) : (
              <span className="px-8 py-3.5 bg-neutral-800 text-neutral-500 font-bold rounded-xl text-lg border border-neutral-700 cursor-not-allowed select-none">
                Registrations Closed
              </span>
            )}
            <Link
              href="/statera/sign-in"
              className="px-8 py-3.5 border border-white/20 hover:border-cyan-400/50 text-white font-semibold rounded-xl transition-all duration-200 text-lg hover:bg-white/5"
            >
              Already registered? Login
            </Link>
          </div>
        </div>
      </section>

      {/* Event highlights */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          What to expect
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: "🛠️",
              title: "Hands-on Workshop",
              desc: "Build real mechatronics systems from scratch with expert guidance.",
            },
            {
              icon: "👥",
              title: "Team Challenges",
              desc: "Form teams, compete, and solve exciting engineering problems.",
            },
            {
              icon: "🎫",
              title: "Digital Tickets",
              desc: "Get unique QR-coded tickets for entry, food, kits, and certificates.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 text-center hover:border-cyan-500/30 transition-colors"
            >
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
              <p className="text-neutral-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
