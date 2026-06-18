// src/app/admin/events/actions.ts
'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase-admin';

export async function getEvents() {
  try {
    const events = await prisma.event.findMany({
      include: { images: true },
      orderBy: { date: 'desc' },
    });
    return events;
  } catch (error) {
    console.error('Error fetching events:', error);
    return [];
  }
}

export async function getEventById(id: string) {
  try {
    const event = await prisma.event.findUnique({
      where: { id },
      include: { images: true },
    });
    return event;
  } catch (error) {
    console.error('Error fetching event:', error);
    return null;
  }
}

export async function getEventBySlug(slug: string) {
  try {
    const event = await (prisma as any).event.findUnique({
      where: { slug },
      include: { images: true, scanActions: true },
    });
    return event;
  } catch (error) {
    console.error('Error fetching event by slug:', error);
    return null;
  }
}

type PipelineFields = {
  hasRegistration?: boolean;
  endDate?: string | null;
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

export async function createEvent(data: {
  title: string;
  slug: string;
  description: string;
  content: string;
  date: string;
  location: string;
  link?: string;
  note?: string;
  status: 'PAST' | 'ONGOING' | 'UPCOMING';
  coverImage?: string;
  posterImage?: string;
  imageUrls?: string[];
} & PipelineFields) {
  try {
    const event = await (prisma as any).event.create({
      data: {
        title: data.title,
        slug: data.slug,
        description: data.description,
        content: data.content || null,
        date: new Date(data.date),
        location: data.location,
        link: data.link || null,
        note: data.note || null,
        status: data.status,
        coverImage: data.coverImage || null,
        posterImage: data.posterImage || null,
        // Pipeline fields
        hasRegistration: data.hasRegistration ?? false,
        endDate: data.endDate ? new Date(data.endDate) : null,
        logo: data.logo || null,
        eventType: data.eventType ?? 'INDIVIDUAL',
        minTeamSize: data.minTeamSize ?? 1,
        maxTeamSize: data.maxTeamSize ?? 2,
        registrationOpen: data.registrationOpen ?? false,
        paymentEnabled: data.paymentEnabled ?? false,
        paymentOpen: data.paymentOpen ?? false,
        paymentMode: data.paymentMode ?? 'PG',
        paymentAmount: data.paymentAmount ?? null,
        qrImageUrl: data.qrImageUrl || null,
        foodEnabled: data.foodEnabled ?? false,
        leaderboardEnabled: data.leaderboardEnabled ?? false,
        boardingPassEnabled: data.boardingPassEnabled ?? false,
        idCardEnabled: data.idCardEnabled ?? false,
        certificateEnabled: data.certificateEnabled ?? false,
        images: {
          create:
            data.imageUrls
              ?.filter((url) => url.trim() !== '')
              .map((url) => ({ url, alt: data.title })) || [],
        },
      },
    });
    revalidatePath('/admin/events');
    revalidatePath('/events');
    return { success: true, event };
  } catch (error) {
    console.error('Error creating event:', error);
    return { success: false, error: 'Failed to create event' };
  }
}

export async function updateEvent(
  id: string,
  data: {
    title?: string;
    slug?: string;
    description?: string;
    content?: string;
    date?: string;
    location?: string;
    link?: string;
    note?: string;
    status?: 'PAST' | 'ONGOING' | 'UPCOMING';
    coverImage?: string;
    posterImage?: string;
    imageUrls?: string[];
  } & PipelineFields
) {
  try {
    // If imageUrls are provided, delete old images and create new ones
    const imageUpdate = data.imageUrls
      ? {
          images: {
            deleteMany: { eventId: id },
            create: data.imageUrls
              .filter((url) => url.trim() !== '')
              .map((url) => ({ url, alt: data.title || '' })),
          },
        }
      : {};

    const event = await (prisma as any).event.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.slug && { slug: data.slug }),
        ...(data.description && { description: data.description }),
        ...(data.content !== undefined && { content: data.content || null }),
        ...(data.date && { date: new Date(data.date) }),
        ...(data.location && { location: data.location }),
        ...(data.link !== undefined && { link: data.link || null }),
        ...(data.note !== undefined && { note: data.note || null }),
        ...(data.status && { status: data.status }),
        ...(data.coverImage !== undefined && { coverImage: data.coverImage || null }),
        ...(data.posterImage !== undefined && { posterImage: data.posterImage || null }),
        // Pipeline fields
        ...(data.hasRegistration !== undefined && { hasRegistration: data.hasRegistration }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null }),
        ...(data.logo !== undefined && { logo: data.logo || null }),
        ...(data.eventType && { eventType: data.eventType }),
        ...(data.minTeamSize !== undefined && { minTeamSize: data.minTeamSize }),
        ...(data.maxTeamSize !== undefined && { maxTeamSize: data.maxTeamSize }),
        ...(data.registrationOpen !== undefined && { registrationOpen: data.registrationOpen }),
        ...(data.paymentEnabled !== undefined && { paymentEnabled: data.paymentEnabled }),
        ...(data.paymentOpen !== undefined && { paymentOpen: data.paymentOpen }),
        ...(data.paymentMode && { paymentMode: data.paymentMode }),
        ...(data.paymentAmount !== undefined && { paymentAmount: data.paymentAmount }),
        ...(data.qrImageUrl !== undefined && { qrImageUrl: data.qrImageUrl || null }),
        ...(data.foodEnabled !== undefined && { foodEnabled: data.foodEnabled }),
        ...(data.leaderboardEnabled !== undefined && { leaderboardEnabled: data.leaderboardEnabled }),
        ...(data.boardingPassEnabled !== undefined && { boardingPassEnabled: data.boardingPassEnabled }),
        ...(data.idCardEnabled !== undefined && { idCardEnabled: data.idCardEnabled }),
        ...(data.certificateEnabled !== undefined && { certificateEnabled: data.certificateEnabled }),
        ...imageUpdate,
      },
    });
    revalidatePath('/admin/events');
    revalidatePath('/events');
    revalidatePath(`/events/${event.slug}`);
    return { success: true, event };
  } catch (error) {
    console.error('Error updating event:', error);
    return { success: false, error: 'Failed to update event' };
  }
}

export async function updateEventPipelineSettings(slug: string, data: PipelineFields) {
  try {
    const event = await (prisma as any).event.update({
      where: { slug },
      data: {
        ...(data.hasRegistration !== undefined && { hasRegistration: data.hasRegistration }),
        ...(data.endDate !== undefined && { endDate: data.endDate ? new Date(data.endDate) : null }),
        ...(data.logo !== undefined && { logo: data.logo || null }),
        ...(data.eventType && { eventType: data.eventType }),
        ...(data.minTeamSize !== undefined && { minTeamSize: data.minTeamSize }),
        ...(data.maxTeamSize !== undefined && { maxTeamSize: data.maxTeamSize }),
        ...(data.registrationOpen !== undefined && { registrationOpen: data.registrationOpen }),
        ...(data.paymentEnabled !== undefined && { paymentEnabled: data.paymentEnabled }),
        ...(data.paymentOpen !== undefined && { paymentOpen: data.paymentOpen }),
        ...(data.paymentMode && { paymentMode: data.paymentMode }),
        ...(data.paymentAmount !== undefined && { paymentAmount: data.paymentAmount }),
        ...(data.qrImageUrl !== undefined && { qrImageUrl: data.qrImageUrl || null }),
        ...(data.foodEnabled !== undefined && { foodEnabled: data.foodEnabled }),
        ...(data.leaderboardEnabled !== undefined && { leaderboardEnabled: data.leaderboardEnabled }),
        ...(data.boardingPassEnabled !== undefined && { boardingPassEnabled: data.boardingPassEnabled }),
        ...(data.idCardEnabled !== undefined && { idCardEnabled: data.idCardEnabled }),
        ...(data.certificateEnabled !== undefined && { certificateEnabled: data.certificateEnabled }),
      },
    });
    revalidatePath('/admin/events');
    revalidatePath(`/admin/events/${slug}`);
    revalidatePath(`/events/${slug}`);
    return { success: true, event };
  } catch (error) {
    console.error('Error updating pipeline settings:', error);
    return { success: false, error: 'Failed to update settings' };
  }
}

export async function uploadEventLogo(formData: FormData) {
  try {
    const file = formData.get('file') as File;
    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    const supabase = createAdminClient();

    const fileExt = file.name.split('.').pop();
    const fileName = `logos/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from('event-images')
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
    } = supabase.storage.from('event-images').getPublicUrl(fileName);

    return { success: true, url: publicUrl };
  } catch (error) {
    console.error('Error uploading logo:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload logo',
    };
  }
}

export async function deleteEvent(id: string) {
  try {
    // Delete associated images first
    await prisma.image.deleteMany({ where: { eventId: id } });
    await prisma.event.delete({ where: { id } });
    revalidatePath('/admin/events');
    revalidatePath('/events');
    return { success: true };
  } catch (error) {
    console.error('Error deleting event:', error);
    return { success: false, error: 'Failed to delete event' };
  }
}

export async function uploadEventImage(formData: FormData) {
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
      .from('event-images')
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
    } = supabase.storage.from('event-images').getPublicUrl(fileName);

    return { success: true, url: publicUrl };
  } catch (error) {
    console.error('Error uploading image:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload image',
    };
  }
}
