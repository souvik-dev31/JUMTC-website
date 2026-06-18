'use server';

import { prisma } from '@/lib/prisma';

export async function getEventsWithPipeline() {
  try {
    const events = await (prisma as any).event.findMany({
      where: { hasRegistration: true },
      select: {
        id: true,
        title: true,
        slug: true,
        scanActions: {
          select: { id: true, code: true, label: true, sortOrder: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { date: 'desc' },
    });
    return events;
  } catch (error) {
    console.error('Error fetching events with pipeline:', error);
    return [];
  }
}
