// src/app/(admin)/admin/member/MemberEditForm.tsx
'use client';

import React, { useState, useCallback } from 'react';
import { updateMember, uploadMemberImage } from './actions';
import { Save, Upload, X, Camera, User } from 'lucide-react';

type MemberForEdit = {
  id: string;
  memberId: string;
  name: string;
  email: string;
  phone: string;
  github: string | null;
  linkedin: string | null;
  image: string | null;
  clubImage: string | null;
  avatar: string | null;
  batch: string;
  designation: string;
  teamId: string;
  team: { id: string; name: string };
};

type TeamOption = { id: string; name: string };

const DESIGNATIONS = [
  'CHAIRPERSON',
  'SECRETARY',
  'TREASURER',
  'COORDINATOR',
  'LEAD',
  'MEMBER',
  'ALUMNI',
];

export default function MemberEditForm({
  member,
  teams,
  onClose,
}: {
  member: MemberForEdit;
  teams: TeamOption[];
  onClose: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    name: member.name,
    email: member.email,
    phone: member.phone,
    github: member.github || '',
    linkedin: member.linkedin || '',
    image: member.image || '',
    clubImage: member.clubImage || '',
    avatar: member.avatar || '',
    batch: member.batch,
    designation: member.designation,
    teamId: member.teamId,
  });

  const handleImageUpload = useCallback(
    async (file: File, field: 'image' | 'clubImage' | 'avatar') => {
      setUploading(field);
      try {
        const fd = new FormData();
        fd.append('file', file);
        const result = await uploadMemberImage(fd);
        if (result.success && result.url) {
          setForm((prev) => ({ ...prev, [field]: result.url }));
        } else {
          alert('Upload failed: ' + (result.error || 'Unknown error'));
        }
      } catch {
        alert('Upload failed');
      } finally {
        setUploading(null);
      }
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      const result = await updateMember(member.id, form);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        alert('Failed to update member: ' + (result.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Error updating member: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const ImageUploadBlock = ({
    label,
    field,
    value,
  }: {
    label: string;
    field: 'image' | 'clubImage' | 'avatar';
    value: string;
  }) => (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-neutral-300">
        {label}
      </label>
      <div className="flex items-start gap-4">
        {/* Preview */}
        <div className="w-24 h-24 rounded-xl bg-neutral-800 border border-neutral-700 overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-8 h-8 text-neutral-600" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          {/* URL input */}
          <input
            type="text"
            value={value}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, [field]: e.target.value }))
            }
            placeholder="Image URL or upload below"
            className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-cyan-500 transition-colors"
          />
          {/* Upload button */}
          <label className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-lg cursor-pointer transition-colors text-sm">
            {uploading === field ? (
              <span className="text-cyan-400">Uploading…</span>
            ) : (
              <>
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>Upload</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading === field}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file, field);
              }}
            />
          </label>
          {/* Clear button */}
          {value && (
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({ ...prev, [field]: '' }))
              }
              className="ml-2 text-xs text-red-400 hover:text-red-300"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      style={{ animation: 'membersNavFadeIn 0.2s ease-out' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl"
        style={{ animation: 'membersNavSlideUp 0.3s ease-out' }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-neutral-950 border-b border-neutral-800 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-white">Edit Member</h2>
            <p className="text-sm text-neutral-500">
              {member.memberId} — {member.team.name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {success && (
            <div className="px-4 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-sm font-medium">
              ✓ Member updated successfully
            </div>
          )}

          {/* Images Section */}
          <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-5 space-y-5">
            <div className="flex items-center gap-2 mb-1">
              <Camera className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Photos
              </h3>
            </div>

            <ImageUploadBlock
              label="Profile Image (existing)"
              field="image"
              value={form.image}
            />
            <ImageUploadBlock
              label="Club Image (team/club photo)"
              field="clubImage"
              value={form.clubImage}
            />
            <ImageUploadBlock
              label="Avatar (personal headshot)"
              field="avatar"
              value={form.avatar}
            />
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phone: e.target.value }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                Batch
              </label>
              <input
                type="text"
                value={form.batch}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, batch: e.target.value }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                GitHub
              </label>
              <input
                type="text"
                value={form.github}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, github: e.target.value }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                LinkedIn
              </label>
              <input
                type="text"
                value={form.linkedin}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, linkedin: e.target.value }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                Designation
              </label>
              <select
                value={form.designation}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    designation: e.target.value,
                  }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              >
                {DESIGNATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-neutral-300 mb-1">
                Team
              </label>
              <select
                value={form.teamId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, teamId: e.target.value }))
                }
                className="w-full px-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg focus:outline-none focus:border-cyan-500 transition-colors"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-neutral-700 text-neutral-400 rounded-lg hover:bg-neutral-800 hover:text-white transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
