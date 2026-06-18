// src/app/admin/events/[slug]/edit/page.tsx
import React from 'react';
import { getEventBySlug } from '../../actions';
import EventForm from '../../EventForm';
import { notFound } from 'next/navigation';

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Edit Event</h1>
        <EventForm event={event} />
      </div>
    </div>
  );
}
