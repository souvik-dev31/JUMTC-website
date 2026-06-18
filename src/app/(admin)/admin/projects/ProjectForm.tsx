// src/app/admin/projects/ProjectForm.tsx
'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createProject, updateProject, uploadProjectImage } from './actions';
import { Save, X, Upload, Image as ImageIcon, Eye, Edit3, Plus, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Tag = { id: string; name: string };

type ProjectData = {
  id?: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  content: string | null;
  status: string;
  date: Date | null;
  githubLink: string | null;
  tags?: Array<{ id: string; name: string }>;
  images?: Array<{ id: string; url: string; alt?: string | null }>;
};

const STATUS_OPTIONS = ['In Progress', 'Research Phase', 'Ongoing', 'Completed'];

const MONTHS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 11 }, (_, i) => String(currentYear - 5 + i));

export default function ProjectForm({
  tags,
  project,
}: {
  tags: Tag[];
  project?: ProjectData;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [formData, setFormData] = useState({
    title: project?.title || '',
    slug: project?.slug || '',
    subtitle: project?.subtitle || '',
    description: project?.description || '',
    content: project?.content || '',
    status: project?.status || 'In Progress',
    dateMonth: project?.date
      ? String(new Date(project.date).getMonth() + 1).padStart(2, '0')
      : '',
    dateYear: project?.date
      ? String(new Date(project.date).getFullYear())
      : '',
    githubLink: project?.githubLink || '',
    tagIds: project?.tags?.map((t) => t.id) || [],
    imageUrls: project?.images?.map((img) => img.url) || [''],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        date: formData.dateYear && formData.dateMonth
          ? `${formData.dateYear}-${formData.dateMonth}-01`
          : '',
        imageUrls: formData.imageUrls.filter((u) => u.trim() !== ''),
      };
      if (project?.id) {
        await updateProject(project.id, payload);
      } else {
        await createProject(payload);
      }
      router.push('/admin/projects');
    } catch {
      alert('Failed to save project');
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

  const handleImageUpload = useCallback(
    async (file: File, insertIntoMarkdown = false) => {
      setUploading(true);
      try {
        const fd = new FormData();
        fd.append('file', file);
        const result = await uploadProjectImage(fd);
        if (result.success && result.url) {
          if (insertIntoMarkdown) {
            const textarea = textareaRef.current;
            const imageMarkdown = `\n![${file.name}](${result.url})\n`;
            if (textarea) {
              const start = textarea.selectionStart;
              const end = textarea.selectionEnd;
              const text = formData.content;
              const newContent = text.substring(0, start) + imageMarkdown + text.substring(end);
              setFormData({ ...formData, content: newContent });
            } else {
              setFormData({ ...formData, content: formData.content + imageMarkdown });
            }
          }
          return result.url;
        } else {
          alert('Failed to upload image: ' + (result.error || 'Unknown error'));
          return null;
        }
      } catch {
        alert('Failed to upload image');
        return null;
      } finally {
        setUploading(false);
      }
    },
    [formData]
  );

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await handleImageUpload(file, false);
    if (url) {
      const newUrls = [...formData.imageUrls];
      newUrls[index] = url;
      setFormData({ ...formData, imageUrls: newUrls });
    }
  };

  const handleContentImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleImageUpload(file, true);
  };

  const addImageField = () => {
    setFormData({ ...formData, imageUrls: [...formData.imageUrls, ''] });
  };

  const removeImageField = (index: number) => {
    const newUrls = formData.imageUrls.filter((_, i) => i !== index);
    setFormData({ ...formData, imageUrls: newUrls.length === 0 ? [''] : newUrls });
  };

  const insertMarkdown = (syntax: string, wrap = false) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = formData.content;
    const selected = text.substring(start, end);
    let newText: string;
    if (wrap && selected) {
      newText = text.substring(0, start) + syntax + selected + syntax + text.substring(end);
    } else {
      newText = text.substring(0, start) + syntax + text.substring(end);
    }
    setFormData({ ...formData, content: newText });
    setTimeout(() => {
      textarea.focus();
      const pos = start + syntax.length + (wrap ? selected.length + syntax.length : 0);
      textarea.setSelectionRange(pos, pos);
    }, 0);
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

        {/* Subtitle */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Subtitle</label>
          <input
            type="text"
            value={formData.subtitle}
            onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
            placeholder="e.g., Next-Gen Rover Challenge"
          />
        </div>

        {/* Description (short) */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Short Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors resize-none"
            placeholder="Brief description shown on the projects timeline"
            required
          />
        </div>

        {/* Content (Markdown) */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold">Writeup (Markdown)</label>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1 px-3 py-1.5 text-xs bg-neutral-800 hover:bg-neutral-700 rounded-lg cursor-pointer transition-colors">
                <ImageIcon className="w-3.5 h-3.5" />
                Insert Image
                <input type="file" accept="image/*" onChange={handleContentImageUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => setPreviewMode(!previewMode)}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  previewMode ? 'bg-cyan-600 text-white' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                }`}
              >
                {previewMode ? <><Edit3 className="w-3.5 h-3.5" /> Edit</> : <><Eye className="w-3.5 h-3.5" /> Preview</>}
              </button>
            </div>
          </div>

          {!previewMode && (
            <div className="flex flex-wrap gap-1 mb-2 p-2 bg-neutral-950 border border-neutral-800 rounded-t-lg border-b-0">
              {[
                { label: 'H2', syntax: '## ', wrap: false },
                { label: 'H3', syntax: '### ', wrap: false },
                { label: 'B', syntax: '**', wrap: true, className: 'font-bold' },
                { label: 'I', syntax: '*', wrap: true, className: 'italic' },
                { label: '• List', syntax: '\n- ', wrap: false },
                { label: '1. List', syntax: '\n1. ', wrap: false },
                { label: 'Quote', syntax: '\n> ', wrap: false },
                { label: 'Code', syntax: '\n```\n\n```\n', wrap: false, className: 'font-mono' },
                { label: 'Link', syntax: '[text](url)', wrap: false },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => insertMarkdown(btn.syntax, btn.wrap)}
                  className={`px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors ${btn.className || ''}`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          )}

          {previewMode ? (
            <div className="min-h-[400px] px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg overflow-auto prose prose-invert prose-lg max-w-none text-neutral-300 prose-headings:text-white prose-a:text-cyan-400 prose-img:rounded-xl prose-img:border prose-img:border-neutral-800">
              {formData.content ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{formData.content}</ReactMarkdown>
              ) : (
                <p className="text-neutral-500 italic">Nothing to preview</p>
              )}
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={18}
              className={`w-full px-4 py-3 bg-neutral-950 border border-neutral-800 ${
                !previewMode ? 'rounded-b-lg' : 'rounded-lg'
              } focus:outline-none focus:border-cyan-500 transition-colors resize-none font-mono text-sm`}
              placeholder="Write your project writeup in Markdown..."
            />
          )}

          {uploading && <p className="text-sm text-cyan-400 mt-2 animate-pulse">Uploading image...</p>}
        </div>

        {/* Grid Row: Status, Date, GitHub */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-semibold mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              required
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Date (Month & Year)</label>
            <div className="flex gap-3">
              <select
                value={formData.dateMonth}
                onChange={(e) => setFormData({ ...formData, dateMonth: e.target.value })}
                className="flex-1 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="">Month</option>
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
              <select
                value={formData.dateYear}
                onChange={(e) => setFormData({ ...formData, dateYear: e.target.value })}
                className="w-28 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="">Year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">GitHub Link (optional)</label>
            <input
              type="url"
              value={formData.githubLink}
              onChange={(e) => setFormData({ ...formData, githubLink: e.target.value })}
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder="https://github.com/..."
            />
          </div>
        </div>

        {/* Tags */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Tags</label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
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
        </div>

        {/* Cover Images */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">Cover Images</label>
          <div className="space-y-3">
            {formData.imageUrls.map((url, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => {
                    const newUrls = [...formData.imageUrls];
                    newUrls[index] = e.target.value;
                    setFormData({ ...formData, imageUrls: newUrls });
                  }}
                  className="flex-1 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                  placeholder="Image URL or upload →"
                />
                <label className="flex items-center gap-1 px-4 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-lg cursor-pointer transition-colors text-sm">
                  <Upload className="w-4 h-4" />
                  Upload
                  <input type="file" accept="image/*" onChange={(e) => handleCoverImageUpload(e, index)} className="hidden" />
                </label>
                {formData.imageUrls.length > 1 && (
                  <button type="button" onClick={() => removeImageField(index)} className="p-3 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addImageField} className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
              <Plus className="w-4 h-4" /> Add another image
            </button>
          </div>

          {formData.imageUrls.some((u) => u.trim() !== '') && (
            <div className="flex flex-wrap gap-3 mt-4">
              {formData.imageUrls.filter((u) => u.trim() !== '').map((url, i) => (
                <div key={i} className="relative w-32 h-20 rounded-lg overflow-hidden border border-neutral-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Cover ${i + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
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
          {loading ? 'Saving...' : project?.id ? 'Update Project' : 'Create Project'}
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
