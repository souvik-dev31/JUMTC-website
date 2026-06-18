// src/app/admin/projects/page.tsx
import React from 'react';
import { getProjects } from './actions';
import ProjectsTable from './ProjectsTable';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ProjectsAdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const projects = await getProjects();

  const inProgress = projects.filter((p) => p.status === 'In Progress').length;
  const ongoing = projects.filter((p) => p.status === 'Ongoing').length;
  const completed = projects.filter((p) => p.status === 'Completed').length;

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Project Management</h1>
            <p className="text-neutral-400">Create, edit, and manage projects</p>
          </div>
          <Link
            href="/admin/projects/new"
            className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Project
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Total Projects</p>
            <p className="text-3xl font-bold">{projects.length}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">In Progress</p>
            <p className="text-3xl font-bold text-cyan-400">{inProgress}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Ongoing</p>
            <p className="text-3xl font-bold text-emerald-400">{ongoing}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Completed</p>
            <p className="text-3xl font-bold text-neutral-500">{completed}</p>
          </div>
        </div>

        <ProjectsTable projects={projects} />
      </div>
    </div>
  );
}
