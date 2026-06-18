// src/app/(admin)/admin/blogs/actions.ts
'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getBlogs() {
  try {
    const blogs = await prisma.blog.findMany({
      include: {
        author: true,
        tags: true,
        images: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return blogs;
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return [];
  }
}

export async function getBlogById(id: string) {
  try {
    const blog = await prisma.blog.findUnique({
      where: { id },
      include: {
        author: true,
        tags: true,
        images: true,
      },
    });
    return blog;
  } catch (error) {
    console.error('Error fetching blog:', error);
    return null;
  }
}

export async function createBlog(data: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image?: string | null;
  date?: string | null;
  readTime: number;
  category: string;
  published: boolean;
  authorId: string;
  tagIds?: string[];
}) {
  try {
    const blog = await prisma.blog.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        readTime: data.readTime,
        category: data.category,
        published: data.published,
        authorId: data.authorId,
        image: data.image ?? null,
        date: data.date ?? null,
        tags: {
          connect: data.tagIds?.map((id) => ({ id })) || [],
        },
      },
    });
    revalidatePath('/admin/blogs');
    return { success: true, blog };
  } catch (error) {
    console.error('Error creating blog:', error);
    return { success: false, error: 'Failed to create blog' };
  }
}

export async function updateBlog(
  id: string,
  data: {
    title?: string;
    slug?: string;
    excerpt?: string;
    content?: string;
    image?: string | null;
    date?: string | null;
    readTime?: number;
    category?: string;
    published?: boolean;
    tagIds?: string[];
  }
) {
  try {
    const updateData: any = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.excerpt !== undefined) updateData.excerpt = data.excerpt;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.readTime !== undefined) updateData.readTime = data.readTime;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.published !== undefined) updateData.published = data.published;
    if (data.image !== undefined) updateData.image = data.image ?? null;
    if (data.date !== undefined) updateData.date = data.date ?? null;
    if (data.tagIds !== undefined) {
      updateData.tags = { set: data.tagIds.map((id) => ({ id })) };
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: updateData,
    });
    revalidatePath('/admin/blogs');
    return { success: true, blog };
  } catch (error) {
    console.error('Error updating blog:', error);
    return { success: false, error: 'Failed to update blog' };
  }
}

export async function deleteBlog(id: string) {
  try {
    await prisma.blog.delete({ where: { id } });
    revalidatePath('/admin/blogs');
    return { success: true };
  } catch (error) {
    console.error('Error deleting blog:', error);
    return { success: false, error: 'Failed to delete blog' };
  }
}

export async function togglePublish(id: string, published: boolean) {
  try {
    await prisma.blog.update({ where: { id }, data: { published } });
    revalidatePath('/admin/blogs');
    return { success: true };
  } catch (error) {
    console.error('Error toggling publish:', error);
    return { success: false, error: 'Failed to toggle publish status' };
  }
}

export async function getAuthors() {
  try {
    const authors = await prisma.member.findMany({
      select: {
        id: true,
        name: true,
        designation: true,
        role: true,
        image: true,
        avatar: true,
      },
      orderBy: { name: 'asc' },
    });
    return authors;
  } catch (error) {
    console.error('Error fetching authors:', error);
    return [];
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

export async function createTag(name: string) {
  try {
    const trimmed = name.trim();
    if (!trimmed) return { success: false, error: 'Tag name is required.' };
    // Upsert — if it already exists just return it
    const tag = await prisma.tag.upsert({
      where: { name: trimmed },
      update: {},
      create: { name: trimmed },
    });
    revalidatePath('/admin/blogs');
    return { success: true, tag };
  } catch (error) {
    console.error('Error creating tag:', error);
    return { success: false, error: 'Failed to create tag.' };
  }
}