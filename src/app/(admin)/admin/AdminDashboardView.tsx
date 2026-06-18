'use client';
import React from 'react';
import { Users, FileText, Rocket, Calendar, ArrowUpRight } from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, color }: any) => (
  <div className="bg-neutral-900/40 border border-neutral-800 p-6 rounded-2xl hover:border-cyan-500/50 transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl bg-neutral-800 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <ArrowUpRight className="w-5 h-5 text-neutral-600 group-hover:text-cyan-400 transition-colors" />
    </div>
    <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">{label}</p>
    <h3 className="text-3xl font-bold mt-1 text-white">{value}</h3>
  </div>
);

export default function AdminDashboardView() {
  return (
    <div className="animate-in fade-in duration-700">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-white">Command <span className="text-cyan-400">Dashboard</span></h1>
        <p className="text-neutral-500 mt-2">Welcome back. All mechatronics subsystems are online.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard label="Active Members" value="142" icon={Users} color="text-blue-400" />
        <StatCard label="Live Projects" value="12" icon={Rocket} color="text-cyan-400" />
        <StatCard label="Blog Articles" value="28" icon={FileText} color="text-purple-400" />
        <StatCard label="Scheduled Events" value="4" icon={Calendar} color="text-orange-400" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-neutral-900/20 border border-neutral-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-4">Recent System Activity</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-black/30 rounded-lg border border-neutral-800/50">
                <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                <p className="text-sm text-neutral-300">Project <span className="text-white font-medium">"Rover v3.1"</span> was updated by Admin</p>
                <span className="text-xs text-neutral-600 ml-auto">2h ago</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border border-cyan-500/20 rounded-2xl p-6 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center mb-4">
            <Rocket className="w-8 h-8 text-cyan-400" />
          </div>
          <h3 className="text-white font-bold">Launch New Content</h3>
          <p className="text-neutral-400 text-sm mt-2 mb-6">Quickly add a new project, blog, or event to the public site.</p>
          <button className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-cyan-400 transition-colors">
            Quick Add
          </button>
        </div>
      </div>
    </div>
  );
}