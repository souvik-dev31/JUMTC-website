// src/app/admin/blogs/BlogsTable.tsx
'use client';

import React, { useState } from 'react';
import { 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Calendar,
  Clock,
  Tag as TagIcon
} from 'lucide-react';
import Link from 'next/link';
import { deleteBlog, togglePublish } from './actions';

type Blog = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  readTime: number;
  published: boolean;
  createdAt: Date;
  author: {
    name: string;
  };
  tags: Array<{ id: string; name: string }>;
};

export default function BlogsTable({ blogs }: { blogs: Blog[] }) {
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBlogs = blogs.filter(blog => {
    const matchesFilter = 
      filter === 'all' ? true :
      filter === 'published' ? blog.published :
      !blog.published;
    
    const matchesSearch = 
      blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.author.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      const result = await deleteBlog(id);
      if (result.success) {
        alert('Blog deleted successfully!');
      } else {
        alert('Failed to delete blog');
      }
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    const result = await togglePublish(id, !currentStatus);
    if (!result.success) {
      alert('Failed to update publish status');
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
      {/* Filters and Search */}
      <div className="p-6 border-b border-neutral-800">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          {/* Search */}
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors flex-1 max-w-md"
          />

          {/* Filter Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all' 
                  ? 'bg-cyan-600 text-white' 
                  : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('published')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'published' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
              }`}
            >
              Published
            </button>
            <button
              onClick={() => setFilter('draft')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'draft' 
                  ? 'bg-yellow-600 text-white' 
                  : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
              }`}
            >
              Drafts
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-neutral-800/50">
            <tr>
              <th className="text-left p-4 font-semibold text-neutral-300">Title</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Category</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Author</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Status</th>
              <th className="text-left p-4 font-semibold text-neutral-300">Created</th>
              <th className="text-right p-4 font-semibold text-neutral-300">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {filteredBlogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-neutral-500">
                  No blogs found
                </td>
              </tr>
            ) : (
              filteredBlogs.map((blog) => (
                <tr key={blog.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="p-4">
                    <div>
                      <p className="font-semibold text-white mb-1">{blog.title}</p>
                      <p className="text-sm text-neutral-400 line-clamp-1">{blog.excerpt}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Clock className="w-3 h-3 text-neutral-500" />
                        <span className="text-xs text-neutral-500">{blog.readTime} min read</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-medium">
                      {blog.category}
                    </span>
                  </td>
                  <td className="p-4 text-neutral-300">{blog.author.name}</td>
                  <td className="p-4">
                    <button
                      onClick={() => handleTogglePublish(blog.id, blog.published)}
                      className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        blog.published
                          ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                          : 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                      }`}
                    >
                      {blog.published ? (
                        <>
                          <Eye className="w-3 h-3" />
                          Published
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          Draft
                        </>
                      )}
                    </button>
                  </td>
                  <td className="p-4 text-sm text-neutral-400">
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/blogs/${blog.id}/edit`}
                        className="p-2 text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(blog.id, blog.title)}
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