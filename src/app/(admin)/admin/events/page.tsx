// src/app/admin/events/page.tsx
import React from 'react';
import { getEvents } from './actions';
import EventsTable from './EventsTable';
import MigrateStateraButton from './MigrateStateraButton';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const events = await getEvents();

  const upcoming = events.filter((e) => e.status === 'UPCOMING').length;
  const ongoing = events.filter((e) => e.status === 'ONGOING').length;
  const past = events.filter((e) => e.status === 'PAST').length;
  const hasStateraInNewSystem = events.some((e) => e.slug === 'statera' && (e as any).hasRegistration);

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Event Management</h1>
            <p className="text-neutral-400">
              Create, edit, and manage events & workshops
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!hasStateraInNewSystem && <MigrateStateraButton />}
            <Link
              href="/admin/events/new"
              className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold transition-colors"
            >
              <Plus className="w-5 h-5" />
              New Event
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Total Events</p>
            <p className="text-3xl font-bold">{events.length}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Upcoming</p>
            <p className="text-3xl font-bold text-cyan-400">{upcoming}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Ongoing</p>
            <p className="text-3xl font-bold text-green-400">{ongoing}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Past</p>
            <p className="text-3xl font-bold text-neutral-500">{past}</p>
          </div>
        </div>

        {/* Events Table */}
        <EventsTable events={events} />
      </div>
    </div>
  );
}
