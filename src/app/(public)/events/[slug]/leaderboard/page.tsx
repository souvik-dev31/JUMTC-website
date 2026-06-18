"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import {
  ArrowLeft,
  Trophy,
  Medal,
  Crown,
  Target,
  Loader2,
} from "lucide-react";
import LottieLoader from "@/components/LottieLoader";

interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  institution?: string;
  memberCount?: number;
  points: number;
  completedGoals: number;
  isCurrentUser?: boolean;
}

interface GoalProgress {
  id: string;
  code: string;
  title: string;
  category: string;
  maxPoints: number;
  completed: boolean;
  points: number;
}

function LeaderboardContent() {
  const params = useParams();
  const slug = params?.slug as string;
  const { isSignedIn } = useUser();

  const [activeTab, setActiveTab] = useState<"rankings" | "progress">("rankings");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [progress, setProgress] = useState<GoalProgress[]>([]);
  const [settings, setSettings] = useState<{ eventType: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      fetch(`/api/events/${slug}/leaderboard`).then((r) => r.json()),
      fetch(`/api/events/${slug}/settings`).then((r) => r.json()),
    ]).then(([lb, s]) => {
      setEntries(lb.entries || []);
      setSettings(s);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  const loadProgress = async () => {
    if (!isSignedIn || !slug) return;
    setProgressLoading(true);
    try {
      const res = await fetch(`/api/events/${slug}/progress`);
      if (res.ok) {
        const data = await res.json();
        setProgress(data.goals || []);
      }
    } finally {
      setProgressLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "progress") loadProgress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isSignedIn]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-neutral-300" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-neutral-400 font-mono text-sm">{rank}</span>;
  };

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  if (loading) return <LottieLoader />;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white pt-6">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href={`/events/${slug}`} className="flex items-center gap-2 text-neutral-400 hover:text-cyan-400 transition-colors mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Event
          </Link>
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-cyan-400" />
            <div>
              <h1 className="text-2xl font-bold">{settings?.name || "Event"} Leaderboard</h1>
              <p className="text-neutral-400 text-sm">{settings?.eventType === "TEAM" ? "Team rankings" : "Individual rankings"}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        {isSignedIn && (
          <div className="flex gap-4 mb-6 border-b border-neutral-800">
            <button
              onClick={() => setActiveTab("rankings")}
              className={`pb-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "rankings" ? "border-cyan-500 text-cyan-400" : "border-transparent text-neutral-400 hover:text-white"
              }`}
            >
              Rankings
            </button>
            <button
              onClick={() => setActiveTab("progress")}
              className={`pb-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "progress" ? "border-cyan-500 text-cyan-400" : "border-transparent text-neutral-400 hover:text-white"
              }`}
            >
              My Progress
            </button>
          </div>
        )}

        {activeTab === "rankings" && (
          <>
            {/* Top 3 Podium */}
            {top3.length > 0 && (
              <div className="flex items-end justify-center gap-4 mb-8">
                {/* 2nd place */}
                {top3[1] && (
                  <div className="text-center flex-1">
                    <div className="w-16 h-16 bg-neutral-700 rounded-full flex items-center justify-center mx-auto mb-2 text-xl font-bold">
                      {top3[1].name[0]}
                    </div>
                    <p className="text-sm font-medium truncate">{top3[1].name}</p>
                    <p className="text-xs text-neutral-400">{top3[1].points} pts</p>
                    <div className="mt-2 bg-neutral-700 rounded-t-xl h-20 flex items-center justify-center">
                      <Medal className="w-6 h-6 text-neutral-300" />
                    </div>
                  </div>
                )}
                {/* 1st place */}
                {top3[0] && (
                  <div className="text-center flex-1">
                    <div className="w-20 h-20 bg-yellow-500/20 border-2 border-yellow-500 rounded-full flex items-center justify-center mx-auto mb-2 text-2xl font-bold">
                      {top3[0].name[0]}
                    </div>
                    <p className="text-sm font-bold text-yellow-400 truncate">{top3[0].name}</p>
                    <p className="text-xs text-neutral-300">{top3[0].points} pts</p>
                    <div className="mt-2 bg-yellow-500/20 border border-yellow-500/30 rounded-t-xl h-28 flex items-center justify-center">
                      <Crown className="w-7 h-7 text-yellow-400" />
                    </div>
                  </div>
                )}
                {/* 3rd place */}
                {top3[2] && (
                  <div className="text-center flex-1">
                    <div className="w-14 h-14 bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-2 text-lg font-bold">
                      {top3[2].name[0]}
                    </div>
                    <p className="text-sm font-medium truncate">{top3[2].name}</p>
                    <p className="text-xs text-neutral-400">{top3[2].points} pts</p>
                    <div className="mt-2 bg-amber-900/30 rounded-t-xl h-12 flex items-center justify-center">
                      <Medal className="w-5 h-5 text-amber-600" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Full Table */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
              <div className="divide-y divide-neutral-800">
                {entries.length === 0 ? (
                  <div className="p-8 text-center text-neutral-500">No rankings yet</div>
                ) : entries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-4 p-4 ${
                      entry.isCurrentUser ? "bg-cyan-500/10 border-l-2 border-cyan-500" : "hover:bg-neutral-800/30"
                    } transition-colors`}
                  >
                    <div className="w-8 flex justify-center">{getRankIcon(entry.rank)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{entry.name}</p>
                      {entry.institution && <p className="text-xs text-neutral-500 truncate">{entry.institution}</p>}
                      {entry.memberCount !== undefined && <p className="text-xs text-neutral-500">{entry.memberCount} members</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-cyan-400 font-bold">{entry.points}</p>
                      <p className="text-xs text-neutral-500">{entry.completedGoals} goals</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "progress" && (
          <div>
            {progressLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-cyan-400 animate-spin" /></div>
            ) : (
              <div className="space-y-3">
                {progress.length === 0 ? (
                  <div className="text-center text-neutral-500 py-8">No goals found</div>
                ) : progress.map((goal) => (
                  <div
                    key={goal.id}
                    className={`bg-neutral-900 border rounded-xl p-4 flex items-center gap-4 ${
                      goal.completed ? "border-green-500/30" : "border-neutral-800"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      goal.completed ? "bg-green-500/20" : "bg-neutral-800"
                    }`}>
                      <Target className={`w-5 h-5 ${goal.completed ? "text-green-400" : "text-neutral-500"}`} />
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${goal.completed ? "text-white" : "text-neutral-400"}`}>{goal.title}</p>
                      <p className="text-xs text-neutral-500">{goal.category} &bull; Max {goal.maxPoints} pts</p>
                    </div>
                    <div className="text-right">
                      {goal.completed ? (
                        <p className="text-green-400 font-bold">+{goal.points}</p>
                      ) : (
                        <p className="text-neutral-600 text-sm">Not completed</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default function EventLeaderboardPage() {
  return (
    <Suspense fallback={<LottieLoader />}>
      <LeaderboardContent />
    </Suspense>
  );
}
