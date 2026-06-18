// src/app/admin/projects/new/page.tsx
import React from 'react';
import { getTags } from '../actions';
import ProjectForm from '../ProjectForm';

export default async function NewProjectPage() {
  const tags = await getTags();

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Create New Project</h1>
        <ProjectForm tags={tags} />
      </div>
    </div>
  );
}
