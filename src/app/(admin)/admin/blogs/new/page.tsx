// src/app/admin/blogs/new/page.tsx
import React from 'react';
import { getAuthors, getTags } from '../actions';
import BlogForm from '../BlogForm';
import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function NewBlogPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const [authors, tags] = await Promise.all([
    getAuthors(),
    getTags(),
  ]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Create New Blog Post</h1>
        <BlogForm authors={authors} tags={tags} />
      </div>
    </div>
  );
}