// src/app/admin/projects/actions.ts
'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase-admin';

export async function getProjects() {
  try {
    const projects = await prisma.project.findMany({
      include: { images: true, tags: true },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });
    return projects;
  } catch (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
}

export async function getProjectById(id: string) {
  try {
    const project = await prisma.project.findUnique({
      where: { id },
      include: { images: true, tags: true, contributors: true },
    });
    return project;
  } catch (error) {
    console.error('Error fetching project:', error);
    return null;
  }
}

export async function createProject(data: {
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  content?: string;
  status: string;
  date?: string;
  githubLink?: string;
  tagIds?: string[];
  imageUrls?: string[];
}) {
  try {
    const project = await prisma.project.create({
      data: {
        title: data.title,
        slug: data.slug,
        subtitle: data.subtitle || null,
        description: data.description,
        content: data.content || null,
        status: data.status,
        date: data.date ? new Date(data.date) : null,
        githubLink: data.githubLink || null,
        tags: {
          connect: data.tagIds?.map((id) => ({ id })) || [],
        },
        images: {
          create:
            data.imageUrls
              ?.filter((url) => url.trim() !== '')
              .map((url) => ({ url, alt: data.title })) || [],
        },
      },
    });
    revalidatePath('/admin/projects');
    revalidatePath('/projects');
    return { success: true, project };
  } catch (error) {
    console.error('Error creating project:', error);
    return { success: false, error: 'Failed to create project' };
  }
}

export async function updateProject(
  id: string,
  data: {
    title?: string;
    slug?: string;
    subtitle?: string;
    description?: string;
    content?: string;
    status?: string;
    date?: string;
    githubLink?: string;
    tagIds?: string[];
    imageUrls?: string[];
  }
) {
  try {
    const imageUpdate = data.imageUrls
      ? {
          images: {
            deleteMany: { projectId: id },
            create: data.imageUrls
              .filter((url) => url.trim() !== '')
              .map((url) => ({ url, alt: data.title || '' })),
          },
        }
      : {};

    const tagUpdate = data.tagIds
      ? { tags: { set: data.tagIds.map((tid) => ({ id: tid })) } }
      : {};

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.slug && { slug: data.slug }),
        ...(data.subtitle !== undefined && { subtitle: data.subtitle || null }),
        ...(data.description && { description: data.description }),
        ...(data.content !== undefined && { content: data.content || null }),
        ...(data.status && { status: data.status }),
        ...(data.date !== undefined && { date: data.date ? new Date(data.date) : null }),
        ...(data.githubLink !== undefined && { githubLink: data.githubLink || null }),
        ...tagUpdate,
        ...imageUpdate,
      },
    });
    revalidatePath('/admin/projects');
    revalidatePath('/projects');
    revalidatePath(`/projects/${project.slug}`);
    return { success: true, project };
  } catch (error) {
    console.error('Error updating project:', error);
    return { success: false, error: 'Failed to update project' };
  }
}

export async function deleteProject(id: string) {
  try {
    await prisma.image.deleteMany({ where: { projectId: id } });
    await prisma.project.delete({ where: { id } });
    revalidatePath('/admin/projects');
    revalidatePath('/projects');
    return { success: true };
  } catch (error) {
    console.error('Error deleting project:', error);
    return { success: false, error: 'Failed to delete project' };
  }
}

export async function uploadProjectImage(formData: FormData) {
  try {
    const file = formData.get('file') as File;
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    const supabase = createAdminClient();

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    // Convert File to Buffer for serverless compatibility (Vercel)
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from('project-images')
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
    } = supabase.storage.from('project-images').getPublicUrl(fileName);

    return { success: true, url: publicUrl };
  } catch (error) {
    console.error('Error uploading image:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload image',
    };
  }
}

export async function getTags() {
  try {
    const tags = await prisma.tag.findMany({ orderBy: { name: 'asc' } });
    return tags;
  } catch (error) {
    console.error('Error fetching tags:', error);
    return [];
  }
}
