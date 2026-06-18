"use client";

import React, { useEffect, useState, Suspense } from "react";
import {
  Trophy, Target, Star, Zap, ChevronDown, ChevronUp,
  Loader2, Award, CheckCircle2, Circle, Lock,
  Wrench, CircuitBoard, Code, Cpu, Gift, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import LottieLoader from "@/components/LottieLoader";

// ── Types ──────────────────────────────────────────────────────
interface LeaderboardTeam {
  id: string;
  name: string;
  rank: number;
  memberCount: number;
  goalPoints: number;
  bonusPoints: number;
  totalPoints: number;
  completedGoals: number;
  totalGoals: number;
}

interface GoalProgress {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  maxPoints: number;
  scoringType: string;
  completed: boolean;
  pointsAwarded: number;
  position: number | null;
  completedAt: string | null;
  note: string | null;
}

interface BonusItem {
  id: string;
  title: string;
  description: string | null;
  points: number;
  createdAt: string;
}

interface TeamProgress {
  team: { id: string; name: string; memberCount: number };
  goals: GoalProgress[];
  bonuses: BonusItem[];
  stats: {
    totalGoals: number;
    completedGoals: number;
    totalGoalPoints: number;
    totalBonusPoints: number;
    totalPoints: number;
  };
}

// ── Helpers ────────────────────────────────────────────────────
const CATEGORY_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  ADMIN: { label: "Admin", icon: Cpu, color: "text-slate-400", bg: "bg-slate-500/20" },
  HARDWARE: { label: "Hardware", icon: Wrench, color: "text-blue-400", bg: "bg-blue-500/20" },
  ELECTRONICS: { label: "Electronics", icon: CircuitBoard, color: "text-purple-400", bg: "bg-purple-500/20" },
  SOFTWARE: { label: "Software", icon: Code, color: "text-green-400", bg: "bg-green-500/20" },
  INTEGRATION: { label: "Integration", icon: Zap, color: "text-amber-400", bg: "bg-amber-500/20" },
  BONUS: { label: "Bonus", icon: Gift, color: "text-yellow-400", bg: "bg-yellow-500/20" },
};

const getRankDisplay = (rank: number) => {
  if (rank === 1) return { emoji: "🥇", gradient: "from-yellow-500/20 to-yellow-600/5", border: "border-yellow-500/40", glow: "shadow-[0_0_30px_rgba(234,179,8,0.15)]" };
  if (rank === 2) return { emoji: "🥈", gradient: "from-slate-400/20 to-slate-500/5", border: "border-slate-400/40", glow: "shadow-[0_0_20px_rgba(148,163,184,0.1)]" };
  if (rank === 3) return { emoji: "🥉", gradient: "from-amber-600/20 to-amber-700/5", border: "border-amber-600/40", glow: "shadow-[0_0_20px_rgba(217,119,6,0.1)]" };
  return { emoji: `#${rank}`, gradient: "", border: "border-neutral-800", glow: "" };
};

// ── Main Page ──────────────────────────────────────────────────
export default function LeaderboardPage() {
  return (
    <Suspense fallback={<LottieLoader />}>
      <LeaderboardContent />
    </Suspense>
  );
}

function LeaderboardContent() {
  const [activeTab, setActiveTab] = useState<"leaderboard" | "progress">("leaderboard");
  const [leaderboard, setLeaderboard] = useState<LeaderboardTeam[]>([]);
  const [teamProgress, setTeamProgress] = useState<TeamProgress | null>(null);
  const [loadingLB, setLoadingLB] = useState(true);
  const [loadingTP, setLoadingTP] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch leaderboard
    fetch("/api/statera/leaderboard")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load leaderboard");
        return res.json();
      })
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingLB(false));

    // Fetch team progress
    fetch("/api/statera/team-progress")
      .then((res) => {
        if (!res.ok) {
          if (res.status === 400) return null; // no team
          throw new Error("Failed to load progress");
        }
        return res.json();
      })
      .then((data) => data && setTeamProgress(data))
      .catch(() => {})
      .finally(() => setLoadingTP(false));
  }, []);

  if (loadingLB) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Link href="/statera/dashboard" className="text-cyan-400 hover:underline">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan-600/5 rounded-full blur-[160px] pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-8 pb-20">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <Link
            href="/statera/dashboard"
            className="p-2 hover:bg-neutral-800 rounded-lg transition-colors text-neutral-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <Trophy className="w-7 h-7 text-yellow-400" />
              <span className="text-cyan-400">Statera</span>{" "}
              <span className="text-white">Leaderboard</span>
            </h1>
            <p className="text-xs text-neutral-500 mt-0.5">
              Live standings · Updated after every micro-goal
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-1 mt-6 mb-6 bg-neutral-900/80 backdrop-blur-sm p-1 rounded-xl border border-neutral-800/50">
          <button
            onClick={() => setActiveTab("leaderboard")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "leaderboard"
                ? "bg-cyan-500/15 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                : "text-neutral-500 hover:text-white"
            }`}
          >
            <Trophy className="w-4 h-4" /> Rankings
          </button>
          <button
            onClick={() => setActiveTab("progress")}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "progress"
                ? "bg-cyan-500/15 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                : "text-neutral-500 hover:text-white"
            }`}
          >
            <Target className="w-4 h-4" /> Your Progress
          </button>
        </div>

        {activeTab === "leaderboard" ? (
          <LeaderboardRankings teams={leaderboard} myTeamId={teamProgress?.team.id} />
        ) : (
          <TeamProgressView progress={teamProgress} loading={loadingTP} />
        )}
      </div>
    </main>
  );
}

// ════════════════════════════════════════════════════════════════
// LEADERBOARD RANKINGS
// ════════════════════════════════════════════════════════════════
function LeaderboardRankings({ teams, myTeamId }: { teams: LeaderboardTeam[]; myTeamId?: string }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (teams.length === 0) {
    return (
      <div className="text-center py-20">
        <Trophy className="w-16 h-16 mx-auto mb-4 text-neutral-700" />
        <p className="text-neutral-500 text-lg">No teams on the leaderboard yet.</p>
        <p className="text-neutral-600 text-sm mt-2">The competition hasn&apos;t started!</p>
      </div>
    );
  }

  // Podium for top 3
  const top3 = teams.slice(0, 3);
  const rest = teams.slice(3);

  return (
    <div className="space-y-4">
      {/* Podium */}
      {top3.length > 0 && (
        <div className="flex items-end justify-center gap-3 pt-4 pb-6">
          {/* 2nd place */}
          {top3.length > 1 && (
            <PodiumCard team={top3[1]} position={2} isMyTeam={top3[1].id === myTeamId} />
          )}
          {/* 1st place */}
          <PodiumCard team={top3[0]} position={1} isMyTeam={top3[0].id === myTeamId} />
          {/* 3rd place */}
          {top3.length > 2 && (
            <PodiumCard team={top3[2]} position={3} isMyTeam={top3[2].id === myTeamId} />
          )}
        </div>
      )}

      {/* Rest of teams */}
      {rest.map((team) => {
        const isMyTeam = team.id === myTeamId;
        return (
          <div
            key={team.id}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
              isMyTeam
                ? "border-cyan-500/30 bg-cyan-500/5 ring-1 ring-cyan-500/20"
                : "border-neutral-800 bg-neutral-900/50 hover:border-neutral-700"
            }`}
          >
            <div className="text-lg font-bold text-neutral-500 w-8 text-center">
              #{team.rank}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold truncate flex items-center gap-2">
                {team.name}
                {isMyTeam && (
                  <span className="text-[10px] px-1.5 py-0.5 bg-cyan-500/20 text-cyan-400 rounded">
                    YOU
                  </span>
                )}
              </div>
              <div className="text-xs text-neutral-500">
                {team.completedGoals}/{team.totalGoals} goals · {team.memberCount} members
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-white">{team.totalPoints}</div>
              <div className="text-[10px] text-neutral-500">points</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PodiumCard({ team, position, isMyTeam }: { team: LeaderboardTeam; position: number; isMyTeam: boolean }) {
  const heights = { 1: "h-36", 2: "h-28", 3: "h-24" };
  const sizes = { 1: "text-4xl", 2: "text-3xl", 3: "text-3xl" };
  const { emoji, gradient, border, glow } = getRankDisplay(position);

  return (
    <div className={`flex flex-col items-center ${position === 1 ? "order-2" : position === 2 ? "order-1" : "order-3"}`}>
      <div
        className={`w-28 sm:w-32 rounded-xl border ${border} bg-gradient-to-b ${gradient} ${glow} p-3 text-center transition-all ${
          isMyTeam ? "ring-2 ring-cyan-500/40" : ""
        }`}
      >
        <div className={`${sizes[position as keyof typeof sizes]} mb-1`}>{emoji}</div>
        <div className="font-bold text-sm truncate">{team.name}</div>
        {isMyTeam && (
          <span className="text-[9px] px-1 py-0.5 bg-cyan-500/20 text-cyan-400 rounded">YOU</span>
        )}
        <div className="text-xl font-extrabold text-white mt-1">{team.totalPoints}</div>
        <div className="text-[10px] text-neutral-500">
          {team.completedGoals}/{team.totalGoals} goals
        </div>
      </div>
      <div className={`w-28 sm:w-32 ${heights[position as keyof typeof heights]} mt-2 rounded-t-lg bg-gradient-to-b from-neutral-800 to-neutral-900 border-x border-t border-neutral-700/50`} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// TEAM PROGRESS VIEW
// ════════════════════════════════════════════════════════════════
function TeamProgressView({ progress, loading }: { progress: TeamProgress | null; loading: boolean }) {
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [showCompleted, setShowCompleted] = useState(true);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 text-cyan-500 animate-spin" />
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="text-center py-20">
        <Target className="w-16 h-16 mx-auto mb-4 text-neutral-700" />
        <p className="text-neutral-500 text-lg">Join a team to see your progress!</p>
        <Link href="/statera/dashboard" className="text-cyan-400 hover:underline text-sm mt-3 inline-block">
          ← Go to Dashboard
        </Link>
      </div>
    );
  }

  const { team, goals, bonuses, stats } = progress;
  const completionPct = stats.totalGoals > 0
    ? Math.round((stats.completedGoals / stats.totalGoals) * 100)
    : 0;

  const categories = ["ALL", ...Object.keys(CATEGORY_CONFIG)];
  const filteredGoals = goals.filter((g) => {
    if (filterCat !== "ALL" && g.category !== filterCat) return false;
    if (!showCompleted && g.completed) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Team Stats Card */}
      <div className="relative overflow-hidden rounded-2xl border border-neutral-800 bg-gradient-to-br from-neutral-900 to-neutral-950 p-5">
        <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/5 rounded-full blur-[60px]" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold">{team.name}</h2>
              <p className="text-xs text-neutral-500">{team.memberCount} members</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-extrabold text-cyan-400">{stats.totalPoints}</div>
              <div className="text-[10px] text-neutral-500">total points</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-400">Progress</span>
              <span className="font-mono text-cyan-400">
                {stats.completedGoals}/{stats.totalGoals} goals ({completionPct}%)
              </span>
            </div>
            <div className="h-3 bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-neutral-800/50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-green-400">{stats.totalGoalPoints}</div>
              <div className="text-[10px] text-neutral-500">Goal Pts</div>
            </div>
            <div className="bg-neutral-800/50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-yellow-400">{stats.totalBonusPoints}</div>
              <div className="text-[10px] text-neutral-500">Bonus Pts</div>
            </div>
            <div className="bg-neutral-800/50 rounded-xl p-3 text-center">
              <div className="text-lg font-bold text-purple-400">{bonuses.length}</div>
              <div className="text-[10px] text-neutral-500">Bonuses</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        {categories.map((cat) => {
          const config = CATEGORY_CONFIG[cat];
          const isAll = cat === "ALL";
          const count = isAll
            ? goals.length
            : goals.filter((g) => g.category === cat).length;

          return (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                filterCat === cat
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
                  : "bg-neutral-900 text-neutral-500 border border-neutral-800 hover:border-neutral-700"
              }`}
            >
              {!isAll && config && <config.icon className="w-3 h-3" />}
              {isAll ? "All" : config?.label || cat}
              <span className="text-[10px] opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Goals List */}
      <div className="space-y-2">
        {filteredGoals.map((goal) => {
          const config = CATEGORY_CONFIG[goal.category] || CATEGORY_CONFIG.ADMIN;
          const Icon = config.icon;

          return (
            <div
              key={goal.id}
              className={`group relative overflow-hidden rounded-xl border transition-all ${
                goal.completed
                  ? "border-green-500/20 bg-green-500/5"
                  : "border-neutral-800 bg-neutral-900/50 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-start gap-3 p-4">
                {/* Status icon */}
                <div className="mt-0.5 shrink-0">
                  {goal.completed ? (
                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center">
                      <Circle className="w-5 h-5 text-neutral-600" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs text-cyan-400">{goal.code}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${config.bg} ${config.color}`}>
                      {config.label}
                    </span>
                    {goal.scoringType === "POSITIONAL" && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400">
                        ⚡ Speed bonus
                      </span>
                    )}
                  </div>
                  <h3 className={`text-sm font-semibold mt-1 ${goal.completed ? "text-green-300" : "text-white"}`}>
                    {goal.title}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5 line-clamp-2">
                    {goal.description}
                  </p>
                  {goal.completed && goal.note && (
                    <p className="text-xs text-green-400/70 mt-1 italic">📝 {goal.note}</p>
                  )}
                </div>

                {/* Points */}
                <div className="text-right shrink-0">
                  {goal.completed ? (
                    <>
                      <div className="text-lg font-bold text-green-400">+{goal.pointsAwarded}</div>
                      {goal.position && (
                        <div className="text-[10px] text-yellow-400 font-medium">
                          #{goal.position} place
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="text-lg font-bold text-neutral-600">{goal.maxPoints}</div>
                      <div className="text-[10px] text-neutral-600">max pts</div>
                    </>
                  )}
                </div>
              </div>

              {/* Completed overlay glow */}
              {goal.completed && (
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent pointer-events-none" />
              )}
            </div>
          );
        })}

        {filteredGoals.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Target className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No goals match your filter.</p>
          </div>
        )}
      </div>

      {/* Bonuses Section */}
      {bonuses.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-neutral-400 flex items-center gap-2">
            <Award className="w-4 h-4 text-yellow-400" /> Bonus Points Earned
          </h3>
          <div className="space-y-2">
            {bonuses.map((bonus) => (
              <div
                key={bonus.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5"
              >
                <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 text-yellow-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{bonus.title}</div>
                  {bonus.description && (
                    <p className="text-xs text-neutral-500">{bonus.description}</p>
                  )}
                </div>
                <div className="text-lg font-bold text-yellow-400 shrink-0">+{bonus.points}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
