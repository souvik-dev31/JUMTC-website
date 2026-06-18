// src/app/(admin)/admin/member/page.tsx
import React from 'react';
import { getMembers, getTeams } from './actions';
import MembersTable from './MembersTable';

export const dynamic = 'force-dynamic';

export default async function MemberManagementPage() {
  const [members, teams] = await Promise.all([getMembers(), getTeams()]);

  const withImages = members.filter(
    (m) => m.image || m.clubImage || m.avatar
  ).length;

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Member Management</h1>
            <p className="text-neutral-400">
              Edit member profiles and upload images
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Total Members</p>
            <p className="text-3xl font-bold">{members.length}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">With Images</p>
            <p className="text-3xl font-bold text-cyan-400">{withImages}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Without Images</p>
            <p className="text-3xl font-bold text-orange-400">
              {members.length - withImages}
            </p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Teams</p>
            <p className="text-3xl font-bold text-purple-400">{teams.length}</p>
          </div>
        </div>

        {/* Members Table */}
        <MembersTable
          members={members.map((m) => ({
            id: m.id,
            memberId: m.memberId,
            name: m.name,
            email: m.email,
            phone: m.phone,
            github: m.github,
            linkedin: m.linkedin,
            image: m.image,
            clubImage: m.clubImage,
            avatar: m.avatar,
            batch: m.batch,
            designation: m.designation,
            teamId: m.teamId,
            team: m.team,
          }))}
          teams={teams.map((t) => ({ id: t.id, name: t.name }))}
        />
      </div>
    </div>
  );
}
