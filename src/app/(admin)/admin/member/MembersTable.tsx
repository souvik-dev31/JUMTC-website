// src/app/(admin)/admin/member/MembersTable.tsx
'use client';

import React, { useState } from 'react';
import { Search, Edit, User, Image as ImageIcon } from 'lucide-react';
import MemberEditForm from './MemberEditForm';

type MemberRow = {
  id: string;
  memberId: string;
  name: string;
  email: string;
  phone: string;
  github: string | null;
  linkedin: string | null;
  image: string | null;
  clubImage: string | null;
  avatar: string | null;
  batch: string;
  designation: string;
  teamId: string;
  team: { id: string; name: string };
};

type TeamOption = { id: string; name: string };

export default function MembersTable({
  members,
  teams,
}: {
  members: MemberRow[];
  teams: TeamOption[];
}) {
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [editingMember, setEditingMember] = useState<MemberRow | null>(null);

  const filtered = members.filter((m) => {
    const matchSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.memberId.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase());
    const matchTeam = !teamFilter || m.teamId === teamFilter;
    return matchSearch && matchTeam;
  });

  const hasImages = (m: MemberRow) =>
    !!(m.image || m.clubImage || m.avatar);

  return (
    <>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Search by name, ID, or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 text-sm transition-colors"
          />
        </div>
        <select
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value)}
          className="px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 text-sm transition-colors"
        >
          <option value="">All Teams</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-neutral-500 mb-4">
        Showing {filtered.length} of {members.length} members
      </p>

      {/* Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-800 text-neutral-400 text-left">
                <th className="px-4 py-3 font-semibold">Member</th>
                <th className="px-4 py-3 font-semibold hidden md:table-cell">Team</th>
                <th className="px-4 py-3 font-semibold hidden md:table-cell">Designation</th>
                <th className="px-4 py-3 font-semibold hidden lg:table-cell">Batch</th>
                <th className="px-4 py-3 font-semibold text-center">Images</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr
                  key={m.id}
                  className="border-b border-neutral-800/50 hover:bg-neutral-800/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-neutral-800 border border-neutral-700 overflow-hidden flex items-center justify-center shrink-0">
                        {m.avatar || m.image ? (
                          <img
                            src={m.avatar || m.image!}
                            alt={m.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-4 h-4 text-neutral-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-white">{m.name}</p>
                        <p className="text-neutral-500 text-xs">
                          {m.memberId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-400 hidden md:table-cell">
                    {m.team.name}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="px-2 py-0.5 text-xs font-medium bg-neutral-800 border border-neutral-700 rounded-full text-neutral-300">
                      {m.designation}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-400 hidden lg:table-cell">
                    {m.batch}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {hasImages(m) ? (
                      <div className="flex items-center justify-center gap-1">
                        {m.image && (
                          <div
                            className="w-6 h-6 rounded bg-neutral-800 border border-neutral-700 overflow-hidden"
                            title="Profile"
                          >
                            <img
                              src={m.image}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        {m.clubImage && (
                          <div
                            className="w-6 h-6 rounded bg-cyan-900/30 border border-cyan-800/40 overflow-hidden"
                            title="Club Image"
                          >
                            <img
                              src={m.clubImage}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        {m.avatar && (
                          <div
                            className="w-6 h-6 rounded-full bg-purple-900/30 border border-purple-800/40 overflow-hidden"
                            title="Avatar"
                          >
                            <img
                              src={m.avatar}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-neutral-600 text-xs">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setEditingMember(m)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-cyan-600 border border-neutral-700 hover:border-cyan-500 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-neutral-500"
                  >
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingMember && (
        <MemberEditForm
          member={editingMember}
          teams={teams}
          onClose={() => setEditingMember(null)}
        />
      )}
    </>
  );
}
