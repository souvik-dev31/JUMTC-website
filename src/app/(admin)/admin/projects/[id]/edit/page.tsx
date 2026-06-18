// src/app/admin/projects/[id]/edit/page.tsx
import React from 'react';
import { getProjectById, getTags } from '../../actions';
import ProjectForm from '../../ProjectForm';
import { notFound } from 'next/navigation';

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, tags] = await Promise.all([getProjectById(id), getTags()]);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Edit Project</h1>
        <ProjectForm tags={tags} project={project} />
      </div>
    </div>
  );
}
