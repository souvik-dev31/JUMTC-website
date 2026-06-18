'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Users,
  Target,
  Scan,
  Settings,
  CreditCard,
  Trophy,
  IdCard,
  Award,
  Search,
  Download,
  Check,
  X,
  Plus,
  Edit,
  Trash2,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  getEventAdminData,
  addScanAction,
  updateScanAction,
  deleteScanAction,
  addGoal,
  updateGoal,
  deleteGoal,
  awardGoalCompletion,
  awardBonus,
  approveQRPayment,
  issueCertificate,
  updateEventSettings,
} from './actions';

type EventData = any;

function PaymentBadge({ payment }: { payment: any }) {
  if (!payment) return <span className="px-2 py-0.5 bg-neutral-700/50 text-neutral-400 text-xs rounded-full">No Payment</span>;
  const styles: Record<string, string> = {
    COMPLETED: 'bg-green-500/20 text-green-400',
    PENDING: 'bg-yellow-500/20 text-yellow-400',
    FAILED: 'bg-red-500/20 text-red-400',
    REFUNDED: 'bg-red-500/20 text-red-400',
  };
  return (
    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${styles[payment.status] || 'bg-neutral-700/50 text-neutral-400'}`}>
      {payment.status}
    </span>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer group">
      <span className="text-sm text-neutral-300 group-hover:text-white transition-colors">{label}</span>
      <div
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-cyan-600' : 'bg-neutral-700'}`}
      >
        <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </div>
    </label>
  );
}

export default function EventAdminPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;

  const [authChecked, setAuthChecked] = useState(false);
  const [event, setEvent] = useState<EventData>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('participants');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/admin/login');
        return;
      }
      setAuthChecked(true);
    };
    checkAuth();
  }, [router]);

  const loadData = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const data = await getEventAdminData(slug);
      setEvent(data);
    } catch (e) {
      showToast('Failed to load event data', 'error');
    } finally {
      setLoading(false);
    }
  }, [slug, showToast]);

  useEffect(() => {
    if (authChecked) loadData();
  }, [authChecked, loadData]);

  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-neutral-400 mb-4">Event not found</p>
          <Link href="/admin/events" className="text-cyan-400 hover:text-cyan-300">Back to Events</Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'participants', label: 'Participants', icon: Users },
    ...(event.eventType === 'TEAM' ? [{ id: 'teams', label: 'Teams', icon: Trophy }] : []),
    ...(event.leaderboardEnabled ? [{ id: 'goals', label: 'Goals', icon: Target }] : []),
    { id: 'scan-actions', label: 'Scan Actions', icon: Scan },
    { id: 'settings', label: 'Settings', icon: Settings },
    ...(event.idCardEnabled ? [{ id: 'id-cards', label: 'ID Cards', icon: IdCard }] : []),
    ...(event.certificateEnabled ? [{ id: 'certificates', label: 'Certificates', icon: Award }] : []),
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-sm font-medium shadow-lg ${
          toast.type === 'success' ? 'bg-green-500/20 border border-green-500/30 text-green-300' : 'bg-red-500/20 border border-red-500/30 text-red-300'
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <Link href="/admin/events" className="flex items-center gap-2 text-neutral-400 hover:text-cyan-400 transition-colors mb-3 text-sm">
              <ArrowLeft className="w-4 h-4" /> Back to Events
            </Link>
            <h1 className="text-3xl font-bold text-white">{event.title}</h1>
            <p className="text-neutral-400 mt-1">
              {event.eventType === 'TEAM' ? 'Team Event' : 'Individual Event'} &bull; {event.participants?.length || 0} participants
            </p>
          </div>
          <Link
            href={`/admin/events/${event.id}/edit`}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm transition-colors"
          >
            <Edit className="w-4 h-4" /> Edit Event
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-neutral-800 pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-cyan-500 text-cyan-400'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        {activeTab === 'participants' && (
          <ParticipantsTab event={event} onAction={loadData} showToast={showToast} />
        )}
        {activeTab === 'teams' && event.eventType === 'TEAM' && (
          <TeamsTab event={event} />
        )}
        {activeTab === 'goals' && event.leaderboardEnabled && (
          <GoalsTab event={event} onAction={loadData} showToast={showToast} slug={slug} />
        )}
        {activeTab === 'scan-actions' && (
          <ScanActionsTab event={event} onAction={loadData} showToast={showToast} slug={slug} />
        )}
        {activeTab === 'settings' && (
          <SettingsTab event={event} onAction={loadData} showToast={showToast} slug={slug} />
        )}
        {activeTab === 'id-cards' && event.idCardEnabled && (
          <IDCardsTab event={event} />
        )}
        {activeTab === 'certificates' && event.certificateEnabled && (
          <CertificatesTab event={event} showToast={showToast} />
        )}
      </div>
    </div>
  );
}

// --- Participants Tab ---
function ParticipantsTab({ event, onAction, showToast }: { event: EventData; onAction: () => void; showToast: (msg: string, type?: 'success' | 'error') => void }) {
  const [search, setSearch] = useState('');
  const [approving, setApproving] = useState<string | null>(null);

  const participants = event.participants || [];
  const filtered = participants.filter((p: any) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalCount = participants.length;
  const paidCount = participants.filter((p: any) => p.payment?.status === 'COMPLETED').length;
  const unpaidCount = totalCount - paidCount;
  const vegCount = participants.filter((p: any) => p.foodPreference === 'VEG').length;
  const nonVegCount = participants.filter((p: any) => p.foodPreference === 'NON_VEG').length;

  const handleApprove = async (participantId: string) => {
    setApproving(participantId);
    try {
      const result = await approveQRPayment(participantId);
      if (result.success) {
        showToast('Payment approved');
        onAction();
      } else {
        showToast(result.error || 'Failed to approve', 'error');
      }
    } finally {
      setApproving(null);
    }
  };

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Institution', 'Year', 'Department', 'Payment Status', 'Food Preference', 'Team'];
    const rows = participants.map((p: any) => [
      p.name, p.email, p.phone, p.institution, p.year, p.department,
      p.payment?.status || 'No Payment', p.foodPreference || '', p.team?.name || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c: string) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.slug}-participants.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total', value: totalCount, color: 'text-white' },
          { label: 'Paid', value: paidCount, color: 'text-green-400' },
          { label: 'Unpaid', value: unpaidCount, color: 'text-yellow-400' },
          ...(event.foodEnabled ? [
            { label: 'VEG', value: vegCount, color: 'text-green-400' },
            { label: 'NON-VEG', value: nonVegCount, color: 'text-orange-400' },
          ] : []),
        ].map((stat) => (
          <div key={stat.label} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-neutral-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Search + Export */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 text-sm"
          />
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm transition-colors"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-800/50">
              <tr>
                <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Name</th>
                <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Email</th>
                <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Institution</th>
                <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Payment</th>
                {event.foodEnabled && <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Food</th>}
                {event.eventType === 'TEAM' && <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Team</th>}
                {event.scanActions?.length > 0 && <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Scans</th>}
                <th className="text-left p-3 text-xs text-neutral-400 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="p-6 text-center text-neutral-500">No participants found</td></tr>
              ) : filtered.map((p: any) => (
                <tr key={p.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="p-3">
                    <p className="text-sm font-medium text-white">{p.name}</p>
                    <p className="text-xs text-neutral-500">{p.phone}</p>
                  </td>
                  <td className="p-3 text-sm text-neutral-300">{p.email}</td>
                  <td className="p-3 text-sm text-neutral-300">
                    <p>{p.institution === 'JADAVPUR_UNIVERSITY' ? 'JU' : p.institutionName || p.institution}</p>
                    <p className="text-xs text-neutral-500">{p.department}, Year {p.year}</p>
                  </td>
                  <td className="p-3"><PaymentBadge payment={p.payment} /></td>
                  {event.foodEnabled && (
                    <td className="p-3 text-xs text-neutral-400">{p.foodPreference || '—'}</td>
                  )}
                  {event.eventType === 'TEAM' && (
                    <td className="p-3 text-xs text-neutral-400">{p.team?.name || '—'}</td>
                  )}
                  {event.scanActions?.length > 0 && (
                    <td className="p-3">
                      <div className="flex gap-1">
                        {event.scanActions.map((action: any) => {
                          const scanned = p.scans?.some((s: any) => s.actionId === action.id);
                          return (
                            <div
                              key={action.id}
                              title={`${action.label}: ${scanned ? 'Scanned' : 'Not scanned'}`}
                              className={`w-2.5 h-2.5 rounded-full ${scanned ? 'bg-green-400' : 'bg-neutral-600'}`}
                            />
                          );
                        })}
                      </div>
                    </td>
                  )}
                  <td className="p-3">
                    {p.payment?.status === 'PENDING' && event.paymentMode === 'QR' && (
                      <button
                        onClick={() => handleApprove(p.id)}
                        disabled={approving === p.id}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-neutral-700 text-white text-xs rounded-lg transition-colors"
                      >
                        {approving === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Approve'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- Teams Tab ---
function TeamsTab({ event }: { event: EventData }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const teams = event.teams || [];

  const getTeamPoints = (team: any) => {
    const goalPts = (team.goalCompletions || []).reduce((a: number, c: any) => a + c.points, 0);
    const bonusPts = (team.bonuses || []).reduce((a: number, b: any) => a + b.points, 0);
    return goalPts + bonusPts;
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-neutral-800 bg-neutral-800/50 grid grid-cols-4 gap-4 text-xs text-neutral-400 font-semibold">
        <span>Team Name</span>
        <span>Leader</span>
        <span>Members</span>
        <span>Points</span>
      </div>
      <div className="divide-y divide-neutral-800">
        {teams.length === 0 ? (
          <div className="p-6 text-center text-neutral-500">No teams yet</div>
        ) : teams.map((team: any) => (
          <div key={team.id}>
            <button
              onClick={() => setExpanded(expanded === team.id ? null : team.id)}
              className="w-full grid grid-cols-4 gap-4 p-4 hover:bg-neutral-800/30 transition-colors text-left"
            >
              <span className="text-sm font-medium text-white">{team.name}</span>
              <span className="text-sm text-neutral-300">
                {team.members.find((m: any) => m.id === team.leaderId)?.name || '—'}
              </span>
              <span className="text-sm text-neutral-400">{team.members.length}</span>
              <span className="text-sm text-cyan-400 font-semibold">{getTeamPoints(team)} pts</span>
            </button>
            {expanded === team.id && (
              <div className="px-4 pb-4 bg-neutral-800/20">
                <p className="text-xs text-neutral-500 mb-2">Invite Code: <span className="font-mono text-cyan-400">{team.inviteCode}</span></p>
                <div className="space-y-1">
                  {team.members.map((m: any) => (
                    <div key={m.id} className="flex items-center gap-2 text-sm text-neutral-300">
                      {m.id === team.leaderId && <span className="text-xs text-yellow-400">Leader</span>}
                      <span>{m.name}</span>
                      <span className="text-neutral-500">{m.email}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Goals Tab ---
function GoalsTab({ event, onAction, showToast, slug }: { event: EventData; onAction: () => void; showToast: (msg: string, type?: 'success' | 'error') => void; slug: string }) {
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newGoal, setNewGoal] = useState({
    code: '', title: '', description: '', category: '', scoringType: 'FIXED' as 'FIXED' | 'POSITIONAL',
    maxPoints: 100, positionalPoints: '', sortOrder: 0,
  });

  const [awardData, setAwardData] = useState({ goalId: '', teamId: '', participantId: '', points: 0, note: '' });
  const [bonusData, setBonusData] = useState({ teamId: '', participantId: '', title: '', description: '', points: 0 });

  const handleAddGoal = async () => {
    setSaving(true);
    try {
      const result = await addGoal(slug, newGoal);
      if (result.success) {
        showToast('Goal added');
        setShowAdd(false);
        setNewGoal({ code: '', title: '', description: '', category: '', scoringType: 'FIXED', maxPoints: 100, positionalPoints: '', sortOrder: 0 });
        onAction();
      } else {
        showToast(result.error || 'Failed to add goal', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!confirm('Delete this goal?')) return;
    const result = await deleteGoal(id);
    if (result.success) { showToast('Goal deleted'); onAction(); }
    else showToast(result.error || 'Failed', 'error');
  };

  const handleAward = async () => {
    const result = await awardGoalCompletion(slug, { ...awardData, points: Number(awardData.points) });
    if (result.success) { showToast('Completion awarded'); onAction(); }
    else showToast(result.error || 'Failed', 'error');
  };

  const handleBonus = async () => {
    const result = await awardBonus(slug, { ...bonusData, points: Number(bonusData.points) });
    if (result.success) { showToast('Bonus awarded'); onAction(); }
    else showToast(result.error || 'Failed', 'error');
  };

  const goals = event.goals || [];
  const teams = event.teams || [];
  const participants = event.participants || [];

  return (
    <div className="space-y-6">
      {/* Goals List */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl">
        <div className="flex items-center justify-between p-4 border-b border-neutral-800">
          <h3 className="font-semibold">Goals</h3>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Goal
          </button>
        </div>

        {showAdd && (
          <div className="p-4 border-b border-neutral-800 bg-neutral-800/30 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500" placeholder="Code (e.g. GOAL_1)" value={newGoal.code} onChange={e => setNewGoal({ ...newGoal, code: e.target.value })} />
              <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500" placeholder="Title" value={newGoal.title} onChange={e => setNewGoal({ ...newGoal, title: e.target.value })} />
              <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500" placeholder="Category" value={newGoal.category} onChange={e => setNewGoal({ ...newGoal, category: e.target.value })} />
              <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500" placeholder="Max Points" type="number" value={newGoal.maxPoints} onChange={e => setNewGoal({ ...newGoal, maxPoints: Number(e.target.value) })} />
              <select className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500" value={newGoal.scoringType} onChange={e => setNewGoal({ ...newGoal, scoringType: e.target.value as 'FIXED' | 'POSITIONAL' })}>
                <option value="FIXED">Fixed</option>
                <option value="POSITIONAL">Positional</option>
              </select>
              <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500" placeholder="Sort Order" type="number" value={newGoal.sortOrder} onChange={e => setNewGoal({ ...newGoal, sortOrder: Number(e.target.value) })} />
            </div>
            <textarea className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500 resize-none" rows={2} placeholder="Description (optional)" value={newGoal.description} onChange={e => setNewGoal({ ...newGoal, description: e.target.value })} />
            <div className="flex gap-2">
              <button onClick={handleAddGoal} disabled={saving} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm transition-colors disabled:bg-neutral-700">
                {saving ? 'Saving...' : 'Save Goal'}
              </button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-sm transition-colors">Cancel</button>
            </div>
          </div>
        )}

        <div className="divide-y divide-neutral-800">
          {goals.length === 0 ? (
            <div className="p-6 text-center text-neutral-500">No goals yet</div>
          ) : goals.map((goal: any) => (
            <div key={goal.id} className="flex items-center justify-between p-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-cyan-400">{goal.code}</span>
                  <span className="text-sm font-medium text-white">{goal.title}</span>
                  <span className="px-1.5 py-0.5 bg-neutral-800 text-neutral-400 text-xs rounded">{goal.category}</span>
                </div>
                <p className="text-xs text-neutral-500">{goal.scoringType} &bull; Max {goal.maxPoints} pts &bull; {goal.completions?.length || 0} completions</p>
              </div>
              <button onClick={() => handleDeleteGoal(goal.id)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Award Completion */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
        <h3 className="font-semibold mb-4">Award Goal Completion</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <select className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" value={awardData.goalId} onChange={e => setAwardData({ ...awardData, goalId: e.target.value })}>
            <option value="">Select Goal</option>
            {goals.map((g: any) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
          {event.eventType === 'TEAM' ? (
            <select className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" value={awardData.teamId} onChange={e => setAwardData({ ...awardData, teamId: e.target.value })}>
              <option value="">Select Team</option>
              {teams.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          ) : (
            <select className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" value={awardData.participantId} onChange={e => setAwardData({ ...awardData, participantId: e.target.value })}>
              <option value="">Select Participant</option>
              {participants.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <input type="number" className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" placeholder="Points" value={awardData.points} onChange={e => setAwardData({ ...awardData, points: Number(e.target.value) })} />
          <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" placeholder="Note (optional)" value={awardData.note} onChange={e => setAwardData({ ...awardData, note: e.target.value })} />
        </div>
        <button onClick={handleAward} className="mt-3 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm transition-colors">Award Completion</button>
      </div>

      {/* Award Bonus */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
        <h3 className="font-semibold mb-4">Award Bonus</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {event.eventType === 'TEAM' ? (
            <select className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" value={bonusData.teamId} onChange={e => setBonusData({ ...bonusData, teamId: e.target.value })}>
              <option value="">Select Team</option>
              {teams.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          ) : (
            <select className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" value={bonusData.participantId} onChange={e => setBonusData({ ...bonusData, participantId: e.target.value })}>
              <option value="">Select Participant</option>
              {participants.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" placeholder="Title" value={bonusData.title} onChange={e => setBonusData({ ...bonusData, title: e.target.value })} />
          <input type="number" className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm" placeholder="Points" value={bonusData.points} onChange={e => setBonusData({ ...bonusData, points: Number(e.target.value) })} />
          <input className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm col-span-2" placeholder="Description (optional)" value={bonusData.description} onChange={e => setBonusData({ ...bonusData, description: e.target.value })} />
        </div>
        <button onClick={handleBonus} className="mt-3 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm transition-colors">Award Bonus</button>
      </div>
    </div>
  );
}

// --- Scan Actions Tab ---
function ScanActionsTab({ event, onAction, showToast, slug }: { event: EventData; onAction: () => void; showToast: (msg: string, type?: 'success' | 'error') => void; slug: string }) {
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newAction, setNewAction] = useState({ code: '', label: '', sortOrder: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ code: '', label: '', sortOrder: 0 });

  const handleAdd = async () => {
    setSaving(true);
    try {
      const result = await addScanAction(slug, newAction);
      if (result.success) {
        showToast('Scan action added');
        setShowAdd(false);
        setNewAction({ code: '', label: '', sortOrder: 0 });
        onAction();
      } else {
        showToast(result.error || 'Failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: string) => {
    const result = await updateScanAction(id, editData);
    if (result.success) { showToast('Updated'); setEditingId(null); onAction(); }
    else showToast(result.error || 'Failed', 'error');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this scan action?')) return;
    const result = await deleteScanAction(id);
    if (result.success) { showToast('Deleted'); onAction(); }
    else showToast(result.error || 'Failed', 'error');
  };

  const scanActions = event.scanActions || [];

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl">
      <div className="flex items-center justify-between p-4 border-b border-neutral-800">
        <h3 className="font-semibold">Scan Actions</h3>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Action
        </button>
      </div>

      {showAdd && (
        <div className="p-4 border-b border-neutral-800 bg-neutral-800/30 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <input
              className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
              placeholder="Code (auto-uppercase)"
              value={newAction.code}
              onChange={e => setNewAction({ ...newAction, code: e.target.value.toUpperCase() })}
            />
            <input
              className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
              placeholder="Label"
              value={newAction.label}
              onChange={e => setNewAction({ ...newAction, label: e.target.value })}
            />
            <input
              className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
              placeholder="Sort Order"
              type="number"
              value={newAction.sortOrder}
              onChange={e => setNewAction({ ...newAction, sortOrder: Number(e.target.value) })}
            />
          </div>
          <div className="flex gap-2">
            <button onClick={handleAdd} disabled={saving} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm disabled:bg-neutral-700 transition-colors">
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-sm transition-colors">Cancel</button>
          </div>
        </div>
      )}

      <div className="divide-y divide-neutral-800">
        {scanActions.length === 0 ? (
          <div className="p-6 text-center text-neutral-500">No scan actions yet</div>
        ) : scanActions.map((action: any) => (
          <div key={action.id} className="p-4">
            {editingId === action.id ? (
              <div className="grid grid-cols-3 gap-3">
                <input
                  className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm"
                  value={editData.code}
                  onChange={e => setEditData({ ...editData, code: e.target.value.toUpperCase() })}
                />
                <input
                  className="px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm"
                  value={editData.label}
                  onChange={e => setEditData({ ...editData, label: e.target.value })}
                />
                <div className="flex gap-2">
                  <button onClick={() => handleUpdate(action.id)} className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm">Save</button>
                  <button onClick={() => setEditingId(null)} className="px-3 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs text-cyan-400 mr-2">{action.code}</span>
                  <span className="text-sm text-white">{action.label}</span>
                  <span className="text-xs text-neutral-500 ml-2">sort: {action.sortOrder}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingId(action.id); setEditData({ code: action.code, label: action.label, sortOrder: action.sortOrder }); }} className="p-2 text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(action.id)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Settings Tab ---
function SettingsTab({ event, onAction, showToast, slug }: { event: EventData; onAction: () => void; showToast: (msg: string, type?: 'success' | 'error') => void; slug: string }) {
  const [settings, setSettings] = useState({
    registrationOpen: event.registrationOpen,
    paymentEnabled: event.paymentEnabled,
    paymentOpen: event.paymentOpen,
    paymentMode: event.paymentMode,
    paymentAmount: event.paymentAmount ?? '',
    qrImageUrl: event.qrImageUrl ?? '',
    foodEnabled: event.foodEnabled,
    leaderboardEnabled: event.leaderboardEnabled,
    boardingPassEnabled: event.boardingPassEnabled,
    idCardEnabled: event.idCardEnabled,
    certificateEnabled: event.certificateEnabled,
    maxTeamSize: event.maxTeamSize,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateEventSettings(slug, {
        registrationOpen: settings.registrationOpen,
        paymentEnabled: settings.paymentEnabled,
        paymentOpen: settings.paymentOpen,
        paymentMode: settings.paymentMode,
        paymentAmount: settings.paymentAmount !== '' ? Number(settings.paymentAmount) : null,
        qrImageUrl: settings.qrImageUrl || null,
        foodEnabled: settings.foodEnabled,
        leaderboardEnabled: settings.leaderboardEnabled,
        boardingPassEnabled: settings.boardingPassEnabled,
        idCardEnabled: settings.idCardEnabled,
        certificateEnabled: settings.certificateEnabled,
        maxTeamSize: Number(settings.maxTeamSize),
      });
      if (result.success) {
        showToast('Settings saved');
        onAction();
      } else {
        showToast(result.error || 'Failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-6 max-w-2xl">
      <h3 className="font-semibold text-lg">Pipeline Settings</h3>

      <div className="space-y-4">
        <Toggle label="Registration Open" checked={settings.registrationOpen} onChange={v => setSettings({ ...settings, registrationOpen: v })} />
        <Toggle label="Food Enabled" checked={settings.foodEnabled} onChange={v => setSettings({ ...settings, foodEnabled: v })} />
        <Toggle label="Leaderboard Enabled" checked={settings.leaderboardEnabled} onChange={v => setSettings({ ...settings, leaderboardEnabled: v })} />
        <Toggle label="Boarding Pass Enabled" checked={settings.boardingPassEnabled} onChange={v => setSettings({ ...settings, boardingPassEnabled: v })} />
        <Toggle label="ID Card Enabled" checked={settings.idCardEnabled} onChange={v => setSettings({ ...settings, idCardEnabled: v })} />
        <Toggle label="Certificate Enabled" checked={settings.certificateEnabled} onChange={v => setSettings({ ...settings, certificateEnabled: v })} />
        <Toggle label="Payment Enabled" checked={settings.paymentEnabled} onChange={v => setSettings({ ...settings, paymentEnabled: v })} />

        {settings.paymentEnabled && (
          <div className="ml-4 space-y-4 p-4 bg-neutral-800/50 rounded-lg border border-neutral-700">
            <Toggle label="Payment Open" checked={settings.paymentOpen} onChange={v => setSettings({ ...settings, paymentOpen: v })} />
            <div>
              <label className="block text-sm text-neutral-400 mb-1">Payment Amount (₹)</label>
              <input
                type="number"
                value={settings.paymentAmount}
                onChange={e => setSettings({ ...settings, paymentAmount: e.target.value })}
                className="w-36 px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-sm text-neutral-400 mb-2">Payment Mode</label>
              <div className="flex gap-3">
                {(['PG', 'QR'] as const).map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSettings({ ...settings, paymentMode: mode })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                      settings.paymentMode === mode
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                        : 'border-neutral-700 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    {mode === 'PG' ? 'Payment Gateway' : 'QR Code'}
                  </button>
                ))}
              </div>
            </div>
            {settings.paymentMode === 'QR' && (
              <div>
                <label className="block text-sm text-neutral-400 mb-1">QR Image URL</label>
                <input
                  type="text"
                  value={settings.qrImageUrl}
                  onChange={e => setSettings({ ...settings, qrImageUrl: e.target.value })}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
                  placeholder="https://..."
                />
              </div>
            )}
          </div>
        )}

        {event.eventType === 'TEAM' && (
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Max Team Size</label>
            <input
              type="number"
              min={2}
              max={20}
              value={settings.maxTeamSize}
              onChange={e => setSettings({ ...settings, maxTeamSize: Number(e.target.value) })}
              className="w-24 px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500"
            />
          </div>
        )}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-neutral-700 rounded-lg text-sm font-semibold transition-colors"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
        {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

// --- ID Cards Tab ---
function IDCardsTab({ event }: { event: EventData }) {
  const participants = event.participants || [];

  const downloadAll = () => {
    // In a real implementation this would generate PDF for all
    alert('Download all ID cards — PDF generation would be triggered here');
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={downloadAll} className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm transition-colors">
          <Download className="w-4 h-4" /> Download All
        </button>
      </div>
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-neutral-800/50">
            <tr>
              <th className="text-left p-4 text-xs text-neutral-400 font-semibold">Name</th>
              <th className="text-left p-4 text-xs text-neutral-400 font-semibold">Email</th>
              <th className="text-left p-4 text-xs text-neutral-400 font-semibold">QR Token</th>
              <th className="text-right p-4 text-xs text-neutral-400 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {participants.map((p: any) => (
              <tr key={p.id} className="hover:bg-neutral-800/30 transition-colors">
                <td className="p-4 text-sm text-white">{p.name}</td>
                <td className="p-4 text-sm text-neutral-300">{p.email}</td>
                <td className="p-4 font-mono text-xs text-cyan-400">{p.qrToken?.slice(0, 16)}...</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => alert(`Download ID card for ${p.name}`)}
                    className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-xs transition-colors"
                  >
                    Download ID Card
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- Certificates Tab ---
function CertificatesTab({ event, showToast }: { event: EventData; showToast: (msg: string, type?: 'success' | 'error') => void }) {
  const participants = event.participants || [];
  const paid = participants.filter((p: any) => p.payment?.status === 'COMPLETED');
  const [issuing, setIssuing] = useState<string | null>(null);

  const handleIssue = async (participantId: string, name: string) => {
    setIssuing(participantId);
    try {
      const result = await issueCertificate(participantId);
      if (result.success) showToast(`Certificate issued for ${name}`);
      else showToast('Failed', 'error');
    } finally {
      setIssuing(null);
    }
  };

  const handleIssueAll = async () => {
    showToast('Issuing certificates for all paid participants...');
    for (const p of paid) {
      await issueCertificate(p.id);
    }
    showToast('Certificates issued for all paid participants');
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={handleIssueAll} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-sm transition-colors">
          Issue to All Paid
        </button>
      </div>
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-neutral-800/50">
            <tr>
              <th className="text-left p-4 text-xs text-neutral-400 font-semibold">Name</th>
              <th className="text-left p-4 text-xs text-neutral-400 font-semibold">Email</th>
              <th className="text-left p-4 text-xs text-neutral-400 font-semibold">Payment</th>
              <th className="text-right p-4 text-xs text-neutral-400 font-semibold">Certificate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {participants.map((p: any) => (
              <tr key={p.id} className="hover:bg-neutral-800/30 transition-colors">
                <td className="p-4 text-sm text-white">{p.name}</td>
                <td className="p-4 text-sm text-neutral-300">{p.email}</td>
                <td className="p-4"><PaymentBadge payment={p.payment} /></td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleIssue(p.id, p.name)}
                    disabled={issuing === p.id}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 disabled:bg-neutral-700 rounded-lg text-xs transition-colors"
                  >
                    {issuing === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Issue Certificate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
