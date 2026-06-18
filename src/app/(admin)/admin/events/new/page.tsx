// src/app/admin/events/new/page.tsx
import React from 'react';
import EventForm from '../EventForm';

export default function NewEventPage() {
  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Create New Event</h1>
        <EventForm />
      </div>
    </div>
  );
}
