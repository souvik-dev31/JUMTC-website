// src/app/admin/projects/ProjectsTable.tsx
'use client';

import React, { useState } from 'react';
import { Edit, Trash2, ExternalLink, Github } from 'lucide-react';
import Link from 'next/link';
import { deleteProject } from './actions';

type Project = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  status: string;
  date: Date | null;
  githubLink: string | null;
  content: string | null;
  createdAt: Date;
  tags: Array<{ id: string; name: string }>;
};

const STATUS_STYLES: Record<string, string> = {
  'In Progress': 'bg-cyan-500/20 text-cyan-400',
  'Research Phase': 'bg-purple-500/20 text-purple-400',
  Ongoing: 'bg-emerald-500/20 text-emerald-400',
  Completed: 'bg-neutral-700/40 text-neutral-400',
};

export default function ProjectsTable({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const statuses = ['all', ...new Set(projects.map((p) => p.status))];

  const filteredProjects = projects.filter((p) => {
    const matchesFilter = filter === 'all' || p.status === filter;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      const result = await deleteProject(id);
      if (result.success) {
        alert('Project deleted successfully!');
      } else {
        alert('Failed to delete project');
      }
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="p-6 border-b border-neutral-800">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors flex-1 max-w-md"
          />
          <div className="flex gap-2 flex-wrap">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                  filter === s
                    ? 'bg-cyan-600 text-white'
                    : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                }`}
              >
                {s === 'all' ? 'All' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-neutral-800/50">
            <tr>
              <th className="text-left p-4 font-semibold text-neutral-300">Project</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Status</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Tags</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Writeup</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Date</th>
              <th className="text-right p-4 font-semibold text-neutral-300">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {filteredProjects.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-neutral-500">No projects found</td>
              </tr>
            ) : (
              filteredProjects.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="p-4">
                    <div>
                      <p className="font-semibold text-white mb-1">{p.title}</p>
                      {p.subtitle && <p className="text-xs text-cyan-500 mb-1">{p.subtitle}</p>}
                      <p className="text-sm text-neutral-400 line-clamp-1">{p.description}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[p.status] || 'bg-neutral-700/40 text-neutral-400'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {p.tags.slice(0, 3).map((tag) => (
                        <span key={tag.id} className="px-2 py-0.5 bg-neutral-800 rounded text-xs text-neutral-400">
                          {tag.name}
                        </span>
                      ))}
                      {p.tags.length > 3 && (
                        <span className="text-xs text-neutral-500">+{p.tags.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs ${p.content ? 'text-green-400' : 'text-neutral-600'}`}>
                      {p.content ? '✓ Has writeup' : '— None'}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-neutral-400">
                    {p.date
                      ? new Date(p.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                      : <span className="text-neutral-600">—</span>}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      {p.githubLink && (
                        <a
                          href={p.githubLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-neutral-400 hover:bg-neutral-700 rounded-lg transition-colors"
                          title="GitHub"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                      <Link
                        href={`/projects/${p.slug}`}
                        className="p-2 text-neutral-400 hover:bg-neutral-700 rounded-lg transition-colors"
                        title="View"
                        target="_blank"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/admin/projects/${p.id}/edit`}
                        className="p-2 text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(p.id, p.title)}
                        className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
