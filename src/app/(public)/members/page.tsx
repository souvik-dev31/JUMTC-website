// src/app/(public)/members/page.tsx
import React from 'react';
import {
  Code,
  Wrench,
  Zap,
  User,
  Crown,
  GraduationCap,
  Award,
  Sparkles,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import {
  FacultyCard,
  ExecutiveCard,
  MemberCard,
} from '@/components/MemberFlipCard';
import type { StaticMemberData, MemberData } from '@/components/MemberFlipCard';
import MembersNav from '@/components/MembersNav';
import { ScrollReveal } from '@/components/ScrollReveal';

export const dynamic = "force-dynamic";

// --- Data Types ---
type Team = {
  id: string;
  name: string;
  members: MemberData[];
};

// --- Static Data ---
const facultyAdvisors: StaticMemberData[] = [
  {
    name: "Dr. Dipankar Sanyal",
    role: "President",
    department: "Department of Mechanical Engineering",
    email: "faculty1@jadavpuruniversity.in",
    linkedin: "#",
    image: "https://wxgygdzulxycvfqooqhn.supabase.co/storage/v1/object/public/member-images/Dipankar-Sanyal_1.jpg"
  },
  {
    name: "Dr. Prolay Sharma",
    role: "Convenor",
    department: "Department of Instrumentation and Electronics Engineering",
    email: "faculty2@jadavpuruniversity.in",
    linkedin: "#",
    image: "https://wxgygdzulxycvfqooqhn.supabase.co/storage/v1/object/public/member-images/proloy.jpg"
  },
];

const executiveCommittee: StaticMemberData[] = [
  {
    name: "Kaushik Samanta",
    role: "Chairperson",
    email: "president@jumtc.com",
    linkedin: "#",
    image: "/images/members/Kaushik%20Samanta.jpg"
  },
  {
    name: "Trishit Deb Sharma",
    role: "Secretary",
    email: "vp@jumtc.com",
    linkedin: "#",
    image: "/images/members/Trishit%20Debsharma.jpeg"
  },
  {
    name: "Soham Das",
    role: "Hardware Lead",
    email: "event@jumtc.com",
    linkedin: "#",
    image: "/images/members/Soham%20Das.jpg"
  },
  {
    name: "Md Touhid Alam",
    role: "Electronics Lead",
    email: "event@jumtc.com",
    linkedin: "#",
    image: "/images/members/Md%20Touhid%20Alam.jpg"
  },
  {
    name: "Priyam Adhikary",
    role: "Software Lead",
    email: "event@jumtc.com",
    linkedin: "#",
    image: "/images/members/Priyam%20Adhikary.jpg"
  },
  {
    name: "Sheikh Shoaib Ahmed",
    role: "Science Lead",
    image: "/images/members/Shoaib%20Ahmed.jpeg"
  }
];

const SectionHeader = ({ title, icon: Icon, colorClass }: { title: string, icon: any, colorClass: string }) => (
  <div className="mb-8 sm:mb-16 mt-14 sm:mt-24 relative z-20">
    <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4">
      <div className={`p-2.5 sm:p-3 rounded-xl border ${colorClass} shadow-[0_0_15px_-3px_currentColor]`}>
        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
      </div>
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tighter uppercase">{title}</h2>
    </div>
    <div className="h-[2px] w-24 sm:w-32 mx-auto bg-gradient-to-r from-transparent via-cyan-500 to-transparent blur-[1px]"></div>
    <div className="h-[1px] w-16 sm:w-20 mx-auto bg-cyan-400 mt-[2px]"></div>
  </div>
);

// Map team name to icon and color
const getTeamConfig = (teamName: string) => {
  const configs: Record<string, { icon: any, colorClass: string }> = {
    'Software': {
      icon: Code,
      colorClass: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
    },
    'Electronics': {
      icon: Zap,
      colorClass: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/30',
    },
    'Hardware': {
      icon: Wrench,
      colorClass: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    },
  };

  return configs[teamName] || {
    icon: User,
    colorClass: 'text-cyan-300 bg-cyan-300/10 border-cyan-300/30',
  };
};

// --- Main Page (Server Component) ---
export default async function MembersPage() {
  // Fetch data directly in the server component
  let teams: Team[] = [];
  try {
    teams = await prisma.team.findMany({
      include: {
        members: {
          orderBy: { name: "asc" },
        },
      },
    });
  } catch (e) {
    // DB may not be available in dev
  }

  return (
    <div className="min-h-screen bg-[#060608] text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-hidden">
      {/* Animated background & glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-5"></div>
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[160px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <main className="relative pt-32 pb-32 max-w-7xl mx-auto px-4 sm:px-6 z-10">

        {/* Header Section */}
        <div className="text-center mb-16 sm:mb-28 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[300px] bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none"></div>
          
          <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-950/40 border border-cyan-500/30 rounded-full mb-6 sm:mb-8 shadow-[0_0_20px_-5px_rgba(6,182,212,0.3)] backdrop-blur-md relative z-10">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span className="text-sm text-cyan-300 uppercase tracking-[0.2em] font-bold">Our Team</span>
          </div>

          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black mb-6 tracking-tighter uppercase relative z-10">
            The <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-cyan-200 to-cyan-600">Innovators</span>
          </h1>
        </div>

        {/* Navigation Menu */}
        <div className="relative z-30 mb-8">
           <MembersNav teams={teams.map((t) => ({ id: t.id, name: t.name }))} />
        </div>

        {/* Faculty Advisors Section */}
        <ScrollReveal id="faculty" className="relative group/section py-10">
          {/* Watermark Typography */}
          <div className="absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 text-[80px] sm:text-[180px] font-black text-white/[0.02] whitespace-nowrap pointer-events-none z-0 tracking-tighter mix-blend-plus-lighter w-full text-center overflow-hidden">
            FACULTY
          </div>

          <SectionHeader
            title="Faculty Advisors"
            icon={GraduationCap}
            colorClass="text-cyan-400 bg-cyan-400/10 border-cyan-400/30"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 max-w-4xl mx-auto mb-20 relative z-10">
            {facultyAdvisors.map((faculty, idx) => (
              <ScrollReveal key={idx} delay={idx * 150}>
                <FacultyCard member={faculty} />
              </ScrollReveal>
            ))}
          </div>
        </ScrollReveal>

        {/* Executive Committee Section */}
        <ScrollReveal id="executives" className="relative py-10 mt-10">
          {/* Watermark Typography */}
          <div className="absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 text-[70px] sm:text-[160px] font-black text-cyan-500/[0.02] whitespace-nowrap pointer-events-none z-0 tracking-tight mix-blend-plus-lighter w-full text-center overflow-hidden">
            EXECUTIVES
          </div>
          
          <SectionHeader
            title="Executive Committee"
            icon={Award}
            colorClass="text-cyan-400 bg-cyan-400/10 border-cyan-400/30"
          />
          <div className="mb-24 relative z-10">
            {/* First row - 2 people (Chairperson, Secretary) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8 max-w-4xl mx-auto">
              {executiveCommittee.slice(0, 2).map((exec, idx) => (
                <ScrollReveal key={idx} delay={idx * 150}>
                  <ExecutiveCard member={exec} />
                </ScrollReveal>
              ))}
            </div>

            {/* Second row - remaining leads */}
            {executiveCommittee.length > 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto">
                {executiveCommittee.slice(2).map((exec, idx) => (
                  <ScrollReveal key={idx + 2} delay={idx * 100}>
                    <ExecutiveCard member={exec} />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Dynamic Teams from Database */}
        {teams.map((team) => {
          const config = getTeamConfig(team.name);
          
          // Hidden names requested by user
          const hiddenNames = [
            "Sayan mondal", "Soumadeep karmakar", "JUMTC", 
            "Sk farhan", "Soham Bhattacharya", "Ayushman", "Saptak"
          ].map(name => name.toLowerCase());

          const isVisible = (memberName: string) => {
            const nameLower = memberName.toLowerCase();
            return !hiddenNames.some(hidden => nameLower.includes(hidden));
          };

          const teamLeads = team.members.filter(member => member.designation === 'LEAD' && isVisible(member.name));
          const regularMembers = team.members.filter(member => member.designation === 'MEMBER' && isVisible(member.name));

          // If hiding them leaves the team empty, don't render the team at all
          if (teamLeads.length === 0 && regularMembers.length === 0) return null;

          return (
            <ScrollReveal key={team.id} id={team.name.toLowerCase()} className="relative py-10">
              {/* Watermark Typography */}
              <div className="absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 text-[80px] sm:text-[180px] font-black text-cyan-500/[0.02] whitespace-nowrap pointer-events-none z-0 tracking-tighter mix-blend-plus-lighter uppercase w-full text-center overflow-hidden">
                {team.name}
              </div>

              <SectionHeader
                 title={`${team.name}`}
                 icon={config.icon}
                 colorClass={config.colorClass}
              />

              {/* Team Lead Section */}
              {teamLeads.length > 0 && (
                <div className="relative z-10">
                  <div className="flex items-center justify-center gap-3 mb-8">
                    <div className="h-[1px] w-12 sm:w-20 bg-gradient-to-l from-cyan-400/50 to-transparent"></div>
                    <Crown className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-sm uppercase tracking-[0.2em] text-cyan-300 font-bold">
                       Leadership
                    </h3>
                    <div className="h-[1px] w-12 sm:w-20 bg-gradient-to-r from-cyan-400/50 to-transparent"></div>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 sm:gap-6 mb-12 relative z-10 max-w-7xl mx-auto">
                    {teamLeads.map((member, idx) => (
                      <ScrollReveal key={member.id} delay={idx * 100} className="w-[calc(50%-8px)] sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)]">
                        <MemberCard member={member} isLead={true} />
                      </ScrollReveal>
                    ))}
                  </div>

                  {/* Divider connecting to regular members */}
                  {regularMembers.length > 0 && (
                     <div className="flex justify-center mb-12">
                       <div className="h-16 w-[1px] bg-gradient-to-b from-cyan-500/30 to-transparent"></div>
                     </div>
                  )}
                </div>
              )}

              {/* Regular Team Members */}
              {regularMembers.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 relative z-10 max-w-7xl mx-auto">
                  {regularMembers.map((member, idx) => (
                    <ScrollReveal key={member.id} delay={(idx % 4) * 100}>
                      <MemberCard member={member} isLead={false} />
                    </ScrollReveal>
                  ))}
                </div>
              )}
            </ScrollReveal>
          );
        })}

        {/* Show message if no teams found */}
        {teams.length === 0 && (
          <div className="text-center py-32 relative z-10">
             <div className="inline-flex flex-col items-center gap-4 p-8 bg-neutral-900/50 border border-cyan-500/20 rounded-3xl backdrop-blur-sm">
                <div className="p-4 bg-cyan-500/10 rounded-full border border-cyan-500/20">
                  <User className="w-8 h-8 text-cyan-400" />
                </div>
                <p className="text-cyan-200 text-lg font-medium">No teams found in the database.</p>
                <p className="text-neutral-500 text-sm max-w-sm">Please ensure your database is connected and team data has been populated.</p>
             </div>
          </div>
        )}

      </main>
    </div>
  );
}