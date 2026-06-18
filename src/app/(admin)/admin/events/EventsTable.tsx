// src/app/admin/events/EventsTable.tsx
'use client';

import React, { useState } from 'react';
import {
  Edit,
  Trash2,
  Calendar,
  MapPin,
  ExternalLink,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import { deleteEvent } from './actions';

type Event = {
  id: string;
  title: string;
  slug: string;
  description: string;
  date: Date;
  location: string;
  status: 'PAST' | 'ONGOING' | 'UPCOMING';
  link: string | null;
  note: string | null;
  content: string | null;
  hasRegistration?: boolean;
};

const STATUS_STYLES: Record<string, string> = {
  UPCOMING: 'bg-cyan-500/20 text-cyan-400',
  ONGOING: 'bg-green-500/20 text-green-400',
  PAST: 'bg-neutral-700/40 text-neutral-400',
};

export default function EventsTable({ events }: { events: Event[] }) {
  const [filter, setFilter] = useState<'all' | 'UPCOMING' | 'ONGOING' | 'PAST'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEvents = events.filter((ev) => {
    const matchesFilter = filter === 'all' ? true : ev.status === filter;
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      const result = await deleteEvent(id);
      if (result.success) {
        alert('Event deleted successfully!');
      } else {
        alert('Failed to delete event');
      }
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
      {/* Filters and Search */}
      <div className="p-6 border-b border-neutral-800">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors flex-1 max-w-md"
          />

          <div className="flex gap-2">
            {(['all', 'UPCOMING', 'ONGOING', 'PAST'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                  filter === f
                    ? f === 'all'
                      ? 'bg-cyan-600 text-white'
                      : f === 'UPCOMING'
                        ? 'bg-cyan-600 text-white'
                        : f === 'ONGOING'
                          ? 'bg-green-600 text-white'
                          : 'bg-neutral-600 text-white'
                    : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                }`}
              >
                {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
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
              <th className="text-left p-4 font-semibold text-neutral-300">Event</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Date</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Location</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Status</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Writeup</th>
              <th className="text-right p-4 font-semibold text-neutral-300">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-neutral-500">
                  No events found
                </td>
              </tr>
            ) : (
              filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="p-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-white">{ev.title}</p>
                        {ev.hasRegistration && (
                          <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-400 text-xs rounded font-medium">
                            Pipeline
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-neutral-400 line-clamp-1">
                        {ev.description}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1 text-sm text-neutral-300">
                      <Calendar className="w-3 h-3 text-neutral-500" />
                      {new Date(ev.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1 text-sm text-neutral-300">
                      <MapPin className="w-3 h-3 text-neutral-500" />
                      {ev.location}
                    </div>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[ev.status]}`}
                    >
                      {ev.status.charAt(0) + ev.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs ${
                        ev.content ? 'text-green-400' : 'text-neutral-600'
                      }`}
                    >
                      {ev.content ? '✓ Has writeup' : '— None'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      {ev.hasRegistration && (
                        <Link
                          href={`/admin/events/${ev.slug}`}
                          className="p-2 text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-colors"
                          title="Manage Pipeline"
                        >
                          <Settings className="w-4 h-4" />
                        </Link>
                      )}
                      <Link
                        href={`/events/${ev.slug}`}
                        className="p-2 text-neutral-400 hover:bg-neutral-700 rounded-lg transition-colors"
                        title="View"
                        target="_blank"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/admin/events/${ev.slug}/edit`}
                        className="p-2 text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(ev.id, ev.title)}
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
