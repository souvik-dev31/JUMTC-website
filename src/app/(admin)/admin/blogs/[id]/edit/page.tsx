// src/app/admin/blogs/[id]/edit/page.tsx
import React from 'react';
import { getBlogById, getAuthors, getTags } from '../../actions';
import BlogForm from '../../BlogForm';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { id } = await params;
  const [blog, authors, tags] = await Promise.all([
    getBlogById(id),
    getAuthors(),
    getTags(),
  ]);

  if (!blog) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Edit Blog Post</h1>
        <BlogForm authors={authors} tags={tags} blog={blog} />
      </div>
    </div>
  );
}