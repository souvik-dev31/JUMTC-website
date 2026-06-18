// src/app/admin/blogs/BlogForm.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBlog, updateBlog, createTag } from './actions';
import { Save, X, Upload, Loader2, Plus } from 'lucide-react';

type Author = { id: string; name: string };
type Tag = { id: string; name: string };
type Blog = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  readTime: number;
  category: string;
  published: boolean;
  authorId: string;
  image?: string | null;
  date?: string | null;
  tags?: Array<{ id: string }>;
};

export default function BlogForm({
  authors,
  tags,
  blog,
}: {
  authors: Author[];
  tags: Tag[];
  blog?: Blog;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [imgUploadMsg, setImgUploadMsg] = useState<string | null>(null);

  // Custom tag creation
  const [availableTags, setAvailableTags] = useState<Tag[]>(tags);
  const [newTagName, setNewTagName] = useState('');
  const [tagCreating, setTagCreating] = useState(false);
  const [tagMsg, setTagMsg] = useState<string | null>(null);

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;
    setTagCreating(true);
    setTagMsg(null);
    const result = await createTag(newTagName.trim());
    if (result.success && result.tag) {
      setAvailableTags((prev) =>
        [...prev, result.tag!].sort((a, b) => a.name.localeCompare(b.name))
      );
      setFormData((prev) => ({ ...prev, tagIds: [...prev.tagIds, result.tag!.id] }));
      setNewTagName('');
      setTagMsg('✅ Tag created');
    } else {
      setTagMsg('❌ ' + (result.error || 'Failed'));
    }
    setTagCreating(false);
  };
  const [formData, setFormData] = useState({
    title: blog?.title || '',
    slug: blog?.slug || '',
    excerpt: blog?.excerpt || '',
    content: blog?.content || '',
    readTime: blog?.readTime || 5,
    category: blog?.category || '',
    published: blog?.published || false,
    authorId: blog?.authorId || '',
    image: blog?.image || '',
    date: blog?.date || '',
    tagIds: blog?.tags?.map(t => t.id) || [],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (blog?.id) {
        await updateBlog(blog.id, formData);
      } else {
        await createBlog(formData);
      }
      router.push('/admin/blogs');
    } catch (error) {
      alert('Failed to save blog');
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = () => {
    const slug = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setFormData({ ...formData, slug });
  };

  const handleImageUpload = async (file: File) => {
    setImgUploading(true);
    setImgUploadMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'blogs');
      const res = await fetch('/api/admin/upload-image', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        setFormData(prev => ({ ...prev, image: data.url }));
        setImgUploadMsg('✅ Uploaded');
      } else {
        setImgUploadMsg('❌ ' + (data.error || 'Upload failed'));
      }
    } catch {
      setImgUploadMsg('❌ Upload failed');
    } finally {
      setImgUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
        {/* Title */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Title</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            onBlur={generateSlug}
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
            required
          />
        </div>

        {/* Slug */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Slug</label>
          <input
            type="text"
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
            required
          />
        </div>

        {/* Cover Image */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Cover Image</label>
          <label
            className={`flex flex-col items-center justify-center gap-2 w-full h-28 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
              imgUploading
                ? 'border-cyan-500/50 bg-cyan-500/5'
                : 'border-neutral-700 hover:border-cyan-500/50 hover:bg-cyan-500/5'
            }`}
          >
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={imgUploading}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }}
            />
            {imgUploading ? (
              <>
                <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                <span className="text-cyan-400 text-sm">Uploading…</span>
              </>
            ) : (
              <>
                <Upload className="w-6 h-6 text-neutral-500" />
                <span className="text-neutral-400 text-sm">Click to upload cover image</span>
                <span className="text-neutral-600 text-xs">PNG, JPG, WEBP — max 5 MB</span>
              </>
            )}
          </label>
          {imgUploadMsg && (
            <p className={`mt-1 text-xs ${imgUploadMsg.startsWith('✅') ? 'text-green-400' : 'text-red-400'}`}>
              {imgUploadMsg}
            </p>
          )}
          {formData.image && (
            <div className="mt-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={formData.image} alt="Cover preview" className="h-20 w-36 object-cover rounded-lg border border-neutral-700" />
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                className="text-xs text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Excerpt */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Excerpt</label>
          <textarea
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors resize-none"
            required
          />
        </div>

        {/* Content */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Content</label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            rows={15}
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors resize-none font-mono text-sm"
            required
          />
        </div>

        {/* Grid Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Category */}
          <div>
            <label className="block text-sm font-semibold mb-2">Category</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              required
            />
          </div>

          {/* Publish Date */}
          <div>
            <label className="block text-sm font-semibold mb-2">Publish Date</label>
            <input
              type="text"
              placeholder="e.g. 15 Jan 2026"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Read Time */}
          <div>
            <label className="block text-sm font-semibold mb-2">Read Time (min)</label>
            <input
              type="number"
              value={formData.readTime}
              onChange={(e) => setFormData({ ...formData, readTime: parseInt(e.target.value) })}
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              required
            />
          </div>

          {/* Author */}
          <div>
            <label className="block text-sm font-semibold mb-2">Author</label>
            <select
              value={formData.authorId}
              onChange={(e) => setFormData({ ...formData, authorId: e.target.value })}
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              required
            >
              <option value="">Select Author</option>
              {authors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tags */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Tags</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {availableTags.map((tag) => (
              <label
                key={tag.id}
                className={`px-4 py-2 rounded-lg cursor-pointer transition-colors ${
                  formData.tagIds.includes(tag.id)
                    ? 'bg-cyan-600 text-white'
                    : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.tagIds.includes(tag.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData({ ...formData, tagIds: [...formData.tagIds, tag.id] });
                    } else {
                      setFormData({ ...formData, tagIds: formData.tagIds.filter((id) => id !== tag.id) });
                    }
                  }}
                  className="hidden"
                />
                {tag.name}
              </label>
            ))}
          </div>
          {/* Create new tag inline */}
          <div className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="New tag name..."
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCreateTag(); } }}
              className="flex-1 px-3 py-2 bg-neutral-950 border border-neutral-700 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
            />
            <button
              type="button"
              onClick={handleCreateTag}
              disabled={tagCreating || !newTagName.trim()}
              className="flex items-center gap-1 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 rounded-lg text-sm font-semibold transition-colors"
            >
              {tagCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add
            </button>
          </div>
          {tagMsg && (
            <p className={`mt-1 text-xs ${tagMsg.startsWith('✅') ? 'text-green-400' : 'text-red-400'}`}>
              {tagMsg}
            </p>
          )}
        </div>

        {/* Published */}
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="published"
            checked={formData.published}
            onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
            className="w-5 h-5 rounded bg-neutral-950 border-neutral-800"
          />
          <label htmlFor="published" className="text-sm font-semibold">
            Publish immediately
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-neutral-700 rounded-lg font-semibold transition-colors"
        >
          <Save className="w-5 h-5" />
          {loading ? 'Saving...' : blog?.id ? 'Update Blog' : 'Create Blog'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-lg font-semibold transition-colors"
        >
          <X className="w-5 h-5" />
          Cancel
        </button>
      </div>
    </form>
  );
}