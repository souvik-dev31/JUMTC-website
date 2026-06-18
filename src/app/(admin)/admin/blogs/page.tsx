// src/app/admin/blogs/page.tsx
import React from 'react';
import { getBlogs } from './actions';
import BlogsTable from './BlogsTable';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const blogs = await getBlogs();

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Blog Management</h1>
            <p className="text-neutral-400">Create, edit, and manage your blog posts</p>
          </div>
          <Link
            href="/admin/blogs/new"
            className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Blog Post
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Total Blogs</p>
            <p className="text-3xl font-bold">{blogs.length}</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Published</p>
            <p className="text-3xl font-bold text-green-500">
              {blogs.filter(b => b.published).length}
            </p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
            <p className="text-neutral-400 text-sm mb-2">Drafts</p>
            <p className="text-3xl font-bold text-yellow-500">
              {blogs.filter(b => !b.published).length}
            </p>
          </div>
        </div>

        {/* Blogs Table */}
        <BlogsTable blogs={blogs} />
      </div>
    </div>
  );
}