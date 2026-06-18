// src/app/(admin)/admin/member/actions.ts
'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase-admin';

export async function getMembers() {
  try {
    const members = await prisma.member.findMany({
      include: { team: true },
      orderBy: { name: 'asc' },
    });
    return members;
  } catch (error) {
    console.error('Error fetching members:', error);
    return [];
  }
}

export async function getMemberById(id: string) {
  try {
    const member = await prisma.member.findUnique({
      where: { id },
      include: { team: true },
    });
    return member;
  } catch (error) {
    console.error('Error fetching member:', error);
    return null;
  }
}

export async function getTeams() {
  try {
    return await prisma.team.findMany({ orderBy: { name: 'asc' } });
  } catch (error) {
    console.error('Error fetching teams:', error);
    return [];
  }
}

export async function updateMember(
  id: string,
  data: {
    name?: string;
    email?: string;
    phone?: string;
    github?: string;
    linkedin?: string;
    image?: string;
    clubImage?: string;
    avatar?: string;
    batch?: string;
    designation?: string;
    teamId?: string;
  }
) {
  try {
    await prisma.member.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.email && { email: data.email }),
        ...(data.phone && { phone: data.phone }),
        ...(data.github !== undefined && { github: data.github || null }),
        ...(data.linkedin !== undefined && { linkedin: data.linkedin || null }),
        ...(data.image !== undefined && { image: data.image || null }),
        ...(data.clubImage !== undefined && { clubImage: data.clubImage || null }),
        ...(data.avatar !== undefined && { avatar: data.avatar || null }),
        ...(data.batch && { batch: data.batch }),
        ...(data.designation && { designation: data.designation as any }),
        ...(data.teamId && { teamId: data.teamId }),
      },
    });
    revalidatePath('/admin/member');
    revalidatePath('/members');
    return { success: true };
  } catch (error) {
    console.error('Error updating member:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to update member';
    return { success: false, error: message };
  }
}

export async function uploadMemberImage(formData: FormData) {
  try {
    const file = formData.get('file') as File;
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    const supabase = createAdminClient();

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from('member-images')
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return { success: false, error: uploadError.message };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from('member-images').getPublicUrl(fileName);

    return { success: true, url: publicUrl };
  } catch (error) {
    console.error('Error uploading image:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload image',
    };
  }
}
