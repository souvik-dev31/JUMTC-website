// src/app/admin/events/EventForm.tsx
'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createEvent, updateEvent, uploadEventImage, uploadEventLogo } from './actions';
import { Save, X, Upload, Image as ImageIcon, Eye, Edit3, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type EventData = {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string | null;
  date: Date | string;
  location: string;
  link: string | null;
  note: string | null;
  status: 'PAST' | 'ONGOING' | 'UPCOMING';
  coverImage?: string | null;
  posterImage?: string | null;
  images?: Array<{ id: string; url: string; alt?: string | null }>;
  // Pipeline fields
  hasRegistration?: boolean;
  endDate?: Date | string | null;
  logo?: string | null;
  eventType?: 'INDIVIDUAL' | 'TEAM';
  minTeamSize?: number;
  maxTeamSize?: number;
  registrationOpen?: boolean;
  paymentEnabled?: boolean;
  paymentOpen?: boolean;
  paymentMode?: 'PG' | 'QR';
  paymentAmount?: number | null;
  qrImageUrl?: string | null;
  foodEnabled?: boolean;
  leaderboardEnabled?: boolean;
  boardingPassEnabled?: boolean;
  idCardEnabled?: boolean;
  certificateEnabled?: boolean;
};

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer group">
      <span className="text-sm text-neutral-300 group-hover:text-white transition-colors">{label}</span>
      <div
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${
          checked ? 'bg-cyan-600' : 'bg-neutral-700'
        }`}
      >
        <div
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
    </label>
  );
}

export default function EventForm({ event }: { event?: EventData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [pipelineOpen, setPipelineOpen] = useState(event?.hasRegistration ?? false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const dateValue = event?.date
    ? new Date(event.date).toISOString().slice(0, 16)
    : '';

  const endDateValue = event?.endDate
    ? new Date(event.endDate).toISOString().slice(0, 16)
    : '';

  const [formData, setFormData] = useState({
    title: event?.title || '',
    slug: event?.slug || '',
    description: event?.description || '',
    content: event?.content || '',
    date: dateValue,
    location: event?.location || '',
    link: event?.link || '',
    note: event?.note || '',
    status: event?.status || ('UPCOMING' as 'PAST' | 'ONGOING' | 'UPCOMING'),
    coverImage: event?.coverImage || '',
    posterImage: event?.posterImage || '',
    imageUrls: event?.images?.map((img) => img.url) || [''],
    // Pipeline fields
    hasRegistration: event?.hasRegistration ?? false,
    endDate: endDateValue,
    logo: event?.logo || '',
    eventType: event?.eventType ?? ('INDIVIDUAL' as 'INDIVIDUAL' | 'TEAM'),
    minTeamSize: event?.minTeamSize ?? 1,
    maxTeamSize: event?.maxTeamSize ?? 2,
    registrationOpen: event?.registrationOpen ?? false,
    paymentEnabled: event?.paymentEnabled ?? false,
    paymentOpen: event?.paymentOpen ?? false,
    paymentMode: event?.paymentMode ?? ('PG' as 'PG' | 'QR'),
    paymentAmount: event?.paymentAmount ?? '',
    qrImageUrl: event?.qrImageUrl || '',
    foodEnabled: event?.foodEnabled ?? false,
    leaderboardEnabled: event?.leaderboardEnabled ?? false,
    boardingPassEnabled: event?.boardingPassEnabled ?? false,
    idCardEnabled: event?.idCardEnabled ?? false,
    certificateEnabled: event?.certificateEnabled ?? false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        imageUrls: formData.imageUrls.filter((u) => u.trim() !== ''),
        paymentAmount: formData.paymentAmount !== '' ? Number(formData.paymentAmount) : null,
        endDate: formData.endDate || null,
        logo: formData.logo || null,
        qrImageUrl: formData.qrImageUrl || null,
      };

      if (event?.id) {
        await updateEvent(event.id, payload);
      } else {
        await createEvent(payload);
      }
      router.push('/admin/events');
    } catch (error) {
      alert('Failed to save event');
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
        const result = await uploadEventImage(fd);

        if (result.success && result.url) {
          if (insertIntoMarkdown) {
            const textarea = textareaRef.current;
            if (textarea) {
              const start = textarea.selectionStart;
              const end = textarea.selectionEnd;
              const text = formData.content;
              const imageMarkdown = `\n![${file.name}](${result.url})\n`;
              const newContent =
                text.substring(0, start) + imageMarkdown + text.substring(end);
              setFormData({ ...formData, content: newContent });
            } else {
              setFormData({
                ...formData,
                content: formData.content + `\n![${file.name}](${result.url})\n`,
              });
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

  const handleCoverImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = await handleImageUpload(file, false);
    if (url) {
      const newUrls = [...formData.imageUrls];
      newUrls[index] = url;
      setFormData({ ...formData, imageUrls: newUrls });
    }
  };

  const handleContentImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleImageUpload(file, true);
  };

  const addImageField = () => {
    setFormData({ ...formData, imageUrls: [...formData.imageUrls, ''] });
  };

  const removeImageField = (index: number) => {
    const newUrls = formData.imageUrls.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      imageUrls: newUrls.length === 0 ? [''] : newUrls,
    });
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
      newText =
        text.substring(0, start) + syntax + selected + syntax + text.substring(end);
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

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const result = await uploadEventLogo(fd);
      if (result.success && result.url) {
        setFormData((prev) => ({ ...prev, logo: result.url! }));
      } else {
        alert('Failed to upload logo: ' + (result.error || 'Unknown error'));
      }
    } catch {
      alert('Failed to upload logo');
    } finally {
      setUploading(false);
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
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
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
            onChange={(e) =>
              setFormData({ ...formData, slug: e.target.value })
            }
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
            required
          />
        </div>

        {/* Description (short) */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">
            Short Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows={3}
            className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors resize-none"
            placeholder="Brief description shown on the events listing page"
            required
          />
        </div>

        {/* Content (Markdown) */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold">
              Writeup (Markdown)
            </label>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1 px-3 py-1.5 text-xs bg-neutral-800 hover:bg-neutral-700 rounded-lg cursor-pointer transition-colors">
                <ImageIcon className="w-3.5 h-3.5" />
                Insert Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleContentImageUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => setPreviewMode(!previewMode)}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  previewMode
                    ? 'bg-cyan-600 text-white'
                    : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                }`}
              >
                {previewMode ? (
                  <>
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </>
                )}
              </button>
            </div>
          </div>

          {!previewMode && (
            <div className="flex flex-wrap gap-1 mb-2 p-2 bg-neutral-950 border border-neutral-800 rounded-t-lg border-b-0">
              <button
                type="button"
                onClick={() => insertMarkdown('## ', false)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors font-bold"
              >
                H2
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('### ', false)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors font-bold"
              >
                H3
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('**', true)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors font-bold"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('*', true)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors italic"
              >
                I
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('\n- ', false)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors"
              >
                • List
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('\n1. ', false)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors"
              >
                1. List
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('\n> ', false)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors"
              >
                Quote
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('\n```\n\n```\n', false)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors font-mono"
              >
                Code
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown('[text](url)', false)}
                className="px-2 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 rounded transition-colors"
              >
                Link
              </button>
            </div>
          )}

          {previewMode ? (
            <div className="min-h-[400px] px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg overflow-auto prose prose-invert prose-lg max-w-none text-neutral-300 prose-headings:text-white prose-a:text-cyan-400 prose-img:rounded-xl prose-img:border prose-img:border-neutral-800">
              {formData.content ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {formData.content}
                </ReactMarkdown>
              ) : (
                <p className="text-neutral-500 italic">Nothing to preview</p>
              )}
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              rows={18}
              className={`w-full px-4 py-3 bg-neutral-950 border border-neutral-800 ${
                !previewMode ? 'rounded-b-lg' : 'rounded-lg'
              } focus:outline-none focus:border-cyan-500 transition-colors resize-none font-mono text-sm`}
              placeholder="Write your event writeup in Markdown..."
            />
          )}

          {uploading && (
            <p className="text-sm text-cyan-400 mt-2 animate-pulse">
              Uploading image...
            </p>
          )}
        </div>

        {/* Grid Row: Date, Location, Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-semibold mb-2">
              Date &amp; Time
            </label>
            <input
              type="datetime-local"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder="e.g., Main Auditorium"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as 'PAST' | 'ONGOING' | 'UPCOMING',
                })
              }
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              required
            >
              <option value="UPCOMING">Upcoming</option>
              <option value="ONGOING">Ongoing</option>
              <option value="PAST">Past</option>
            </select>
          </div>
        </div>

        {/* Link & Note */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-semibold mb-2">
              Registration Link (optional)
            </label>
            <input
              type="url"
              value={formData.link}
              onChange={(e) =>
                setFormData({ ...formData, link: e.target.value })
              }
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder="https://forms.google.com/..."
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">
              Note (optional)
            </label>
            <input
              type="text"
              value={formData.note}
              onChange={(e) =>
                setFormData({ ...formData, note: e.target.value })
              }
              className="w-full px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder="e.g., Winner: Team Alpha"
            />
          </div>
        </div>

        {/* Cover Image & Poster Image */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-semibold mb-2">
              Cover Image (Hero banner)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={formData.coverImage}
                onChange={(e) =>
                  setFormData({ ...formData, coverImage: e.target.value })
                }
                className="flex-1 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="Cover image URL or upload →"
              />
              <label className="flex items-center gap-1 px-4 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-lg cursor-pointer transition-colors text-sm whitespace-nowrap">
                <Upload className="w-4 h-4" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await handleImageUpload(file, false);
                    if (url) setFormData((prev) => ({ ...prev, coverImage: url }));
                  }}
                  className="hidden"
                />
              </label>
            </div>
            {formData.coverImage && (
              <div className="mt-3 relative w-full h-32 rounded-lg overflow-hidden border border-neutral-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={formData.coverImage}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, coverImage: '' })}
                  className="absolute top-2 right-2 p-1 bg-red-500/80 hover:bg-red-500 rounded-full transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Poster Image (Event listing card)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={formData.posterImage}
                onChange={(e) =>
                  setFormData({ ...formData, posterImage: e.target.value })
                }
                className="flex-1 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="Poster image URL or upload →"
              />
              <label className="flex items-center gap-1 px-4 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-lg cursor-pointer transition-colors text-sm whitespace-nowrap">
                <Upload className="w-4 h-4" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await handleImageUpload(file, false);
                    if (url) setFormData((prev) => ({ ...prev, posterImage: url }));
                  }}
                  className="hidden"
                />
              </label>
            </div>
            {formData.posterImage && (
              <div className="mt-3 relative w-40 h-56 rounded-lg overflow-hidden border border-neutral-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={formData.posterImage}
                  alt="Poster preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, posterImage: '' })}
                  className="absolute top-2 right-2 p-1 bg-red-500/80 hover:bg-red-500 rounded-full transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Gallery Images */}
        <div className="mb-6">
          <label className="block text-sm font-semibold mb-2">
            Gallery Images
          </label>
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
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleCoverImageUpload(e, index)}
                    className="hidden"
                  />
                </label>
                {formData.imageUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImageField(index)}
                    className="p-3 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addImageField}
              className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add another image
            </button>
          </div>

          {formData.imageUrls.some((u) => u.trim() !== '') && (
            <div className="flex flex-wrap gap-3 mt-4">
              {formData.imageUrls
                .filter((u) => u.trim() !== '')
                .map((url, i) => (
                  <div
                    key={i}
                    className="relative w-32 h-20 rounded-lg overflow-hidden border border-neutral-800"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Cover ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Registration Pipeline Section */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setPipelineOpen(!pipelineOpen)}
          className="w-full flex items-center justify-between p-6 hover:bg-neutral-800/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold">Registration Pipeline</span>
            {formData.hasRegistration && (
              <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 text-xs rounded-full font-medium">
                Enabled
              </span>
            )}
          </div>
          {pipelineOpen ? (
            <ChevronUp className="w-5 h-5 text-neutral-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-neutral-400" />
          )}
        </button>

        {pipelineOpen && (
          <div className="px-6 pb-6 space-y-6 border-t border-neutral-800 pt-6">
            {/* Main toggle */}
            <Toggle
              label="Enable Registration Pipeline"
              checked={formData.hasRegistration}
              onChange={(v) => setFormData({ ...formData, hasRegistration: v })}
            />

            {formData.hasRegistration && (
              <>
                {/* Logo Upload */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Event Logo</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={formData.logo}
                      onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                      className="flex-1 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                      placeholder="Logo URL or upload →"
                    />
                    <label className="flex items-center gap-1 px-4 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-lg cursor-pointer transition-colors text-sm whitespace-nowrap">
                      <Upload className="w-4 h-4" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {formData.logo && (
                    <div className="mt-3 relative w-24 h-24 rounded-lg overflow-hidden border border-neutral-800">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={formData.logo} alt="Logo preview" className="w-full h-full object-contain bg-neutral-950" />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, logo: '' })}
                        className="absolute top-1 right-1 p-0.5 bg-red-500/80 hover:bg-red-500 rounded-full transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                {/* End Date */}
                <div>
                  <label className="block text-sm font-semibold mb-2">End Date &amp; Time (optional)</label>
                  <input
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full md:w-72 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                {/* Event Type */}
                <div>
                  <label className="block text-sm font-semibold mb-3">Event Type</label>
                  <div className="flex gap-3">
                    {(['INDIVIDUAL', 'TEAM'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, eventType: type })}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                          formData.eventType === type
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                            : 'border-neutral-700 bg-neutral-800 text-neutral-400 hover:border-neutral-600'
                        }`}
                      >
                        {type === 'INDIVIDUAL' ? 'Individual' : 'Team'}
                      </button>
                    ))}
                  </div>

                  {formData.eventType === 'TEAM' && (
                    <div className="mt-4 flex gap-6">
                      <div>
                        <label className="block text-sm font-semibold mb-2">Min Team Size</label>
                        <input
                          type="number"
                          min={1}
                          max={formData.maxTeamSize}
                          value={formData.minTeamSize}
                          onChange={(e) => setFormData({ ...formData, minTeamSize: Number(e.target.value) })}
                          className="w-28 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-2">Max Team Size</label>
                        <input
                          type="number"
                          min={formData.minTeamSize}
                          max={20}
                          value={formData.maxTeamSize}
                          onChange={(e) => setFormData({ ...formData, maxTeamSize: Number(e.target.value) })}
                          className="w-28 px-4 py-3 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Feature Toggles */}
                <div>
                  <label className="block text-sm font-semibold mb-4">Feature Toggles</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-neutral-950 rounded-lg border border-neutral-800">
                    <Toggle
                      label="Registration Open"
                      checked={formData.registrationOpen}
                      onChange={(v) => setFormData({ ...formData, registrationOpen: v })}
                    />
                    <Toggle
                      label="Food Enabled"
                      checked={formData.foodEnabled}
                      onChange={(v) => setFormData({ ...formData, foodEnabled: v })}
                    />
                    <div className="space-y-3">
                      <Toggle
                        label="Payment Enabled"
                        checked={formData.paymentEnabled}
                        onChange={(v) => setFormData({ ...formData, paymentEnabled: v })}
                      />
                      {formData.paymentEnabled && (
                        <div className="ml-4 space-y-3">
                          <Toggle
                            label="Payment Open"
                            checked={formData.paymentOpen}
                            onChange={(v) => setFormData({ ...formData, paymentOpen: v })}
                          />
                          <div>
                            <label className="block text-xs text-neutral-400 mb-1">Payment Amount (₹)</label>
                            <input
                              type="number"
                              min={0}
                              value={formData.paymentAmount}
                              onChange={(e) => setFormData({ ...formData, paymentAmount: e.target.value })}
                              className="w-36 px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors text-sm"
                              placeholder="e.g. 499"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-neutral-400 mb-2">Payment Mode</label>
                            <div className="flex gap-3">
                              {(['PG', 'QR'] as const).map((mode) => (
                                <button
                                  key={mode}
                                  type="button"
                                  onClick={() => setFormData({ ...formData, paymentMode: mode })}
                                  className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all ${
                                    formData.paymentMode === mode
                                      ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                                      : 'border-neutral-700 bg-neutral-800 text-neutral-400 hover:border-neutral-600'
                                  }`}
                                >
                                  {mode === 'PG' ? 'Payment Gateway' : 'QR Code'}
                                </button>
                              ))}
                            </div>
                          </div>
                          {formData.paymentMode === 'QR' && (
                            <div>
                              <label className="block text-xs text-neutral-400 mb-1">QR Image URL (optional)</label>
                              <input
                                type="text"
                                value={formData.qrImageUrl}
                                onChange={(e) => setFormData({ ...formData, qrImageUrl: e.target.value })}
                                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors text-sm"
                                placeholder="QR code image URL"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <Toggle
                      label="Leaderboard Enabled"
                      checked={formData.leaderboardEnabled}
                      onChange={(v) => setFormData({ ...formData, leaderboardEnabled: v })}
                    />
                    <Toggle
                      label="Boarding Pass Enabled"
                      checked={formData.boardingPassEnabled}
                      onChange={(v) => setFormData({ ...formData, boardingPassEnabled: v })}
                    />
                    <Toggle
                      label="ID Card Enabled"
                      checked={formData.idCardEnabled}
                      onChange={(v) => setFormData({ ...formData, idCardEnabled: v })}
                    />
                    <Toggle
                      label="Certificate Enabled"
                      checked={formData.certificateEnabled}
                      onChange={(v) => setFormData({ ...formData, certificateEnabled: v })}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-neutral-700 rounded-lg font-semibold transition-colors"
        >
          <Save className="w-5 h-5" />
          {loading
            ? 'Saving...'
            : event?.id
              ? 'Update Event'
              : 'Create Event'}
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
