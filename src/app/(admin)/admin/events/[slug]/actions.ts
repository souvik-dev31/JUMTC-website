'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getEventAdminData(slug: string) {
  try {
    const event = await (prisma as any).event.findUnique({
      where: { slug },
      include: {
        participants: {
          include: {
            payment: true,
            scans: { include: { action: true } },
            team: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        teams: {
          include: {
            members: {
              select: { id: true, name: true, email: true, isTeamLeader: true },
            },
            goalCompletions: true,
            bonuses: true,
          },
        },
        goals: {
          include: { completions: true },
          orderBy: { sortOrder: 'asc' },
        },
        scanActions: { orderBy: { sortOrder: 'asc' } },
        bonuses: true,
      },
    });
    return event;
  } catch (error) {
    console.error('Error fetching event admin data:', error);
    return null;
  }
}

export async function updateEventSettings(slug: string, data: Record<string, unknown>) {
  try {
    const event = await (prisma as any).event.update({
      where: { slug },
      data,
    });
    revalidatePath(`/admin/events/${slug}`);
    revalidatePath(`/events/${slug}`);
    return { success: true, event };
  } catch (error) {
    console.error('Error updating event settings:', error);
    return { success: false, error: 'Failed to update settings' };
  }
}

export async function addScanAction(slug: string, data: { code: string; label: string; sortOrder: number }) {
  try {
    const event = await (prisma as any).event.findUnique({ where: { slug }, select: { id: true } });
    if (!event) return { success: false, error: 'Event not found' };

    const action = await (prisma as any).eventScanAction.create({
      data: {
        eventId: event.id,
        code: data.code.toUpperCase(),
        label: data.label,
        sortOrder: data.sortOrder,
      },
    });
    revalidatePath(`/admin/events/${slug}`);
    return { success: true, action };
  } catch (error) {
    console.error('Error adding scan action:', error);
    return { success: false, error: 'Failed to add scan action' };
  }
}

export async function updateScanAction(id: string, data: { code?: string; label?: string; sortOrder?: number }) {
  try {
    const action = await (prisma as any).eventScanAction.update({
      where: { id },
      data: {
        ...(data.code && { code: data.code.toUpperCase() }),
        ...(data.label && { label: data.label }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      },
    });
    return { success: true, action };
  } catch (error) {
    console.error('Error updating scan action:', error);
    return { success: false, error: 'Failed to update scan action' };
  }
}

export async function deleteScanAction(id: string) {
  try {
    await (prisma as any).eventScanAction.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    console.error('Error deleting scan action:', error);
    return { success: false, error: 'Failed to delete scan action' };
  }
}

export async function addGoal(slug: string, data: {
  code: string;
  title: string;
  description?: string;
  category: string;
  scoringType: 'FIXED' | 'POSITIONAL';
  maxPoints: number;
  positionalPoints?: string;
  sortOrder: number;
}) {
  try {
    const event = await (prisma as any).event.findUnique({ where: { slug }, select: { id: true } });
    if (!event) return { success: false, error: 'Event not found' };

    const goal = await (prisma as any).eventGoal.create({
      data: {
        eventId: event.id,
        code: data.code.toUpperCase(),
        title: data.title,
        description: data.description || null,
        category: data.category,
        scoringType: data.scoringType,
        maxPoints: data.maxPoints,
        positionalPoints: data.positionalPoints || null,
        sortOrder: data.sortOrder,
      },
    });
    revalidatePath(`/admin/events/${slug}`);
    return { success: true, goal };
  } catch (error) {
    console.error('Error adding goal:', error);
    return { success: false, error: 'Failed to add goal' };
  }
}

export async function updateGoal(id: string, data: Record<string, unknown>) {
  try {
    const goal = await (prisma as any).eventGoal.update({ where: { id }, data });
    return { success: true, goal };
  } catch (error) {
    console.error('Error updating goal:', error);
    return { success: false, error: 'Failed to update goal' };
  }
}

export async function deleteGoal(id: string) {
  try {
    await (prisma as any).eventGoal.delete({ where: { id } });
    return { success: true };
  } catch (error) {
    console.error('Error deleting goal:', error);
    return { success: false, error: 'Failed to delete goal' };
  }
}

export async function awardGoalCompletion(slug: string, data: {
  goalId: string;
  teamId?: string;
  participantId?: string;
  points: number;
  position?: number;
  note?: string;
}) {
  try {
    const completion = await (prisma as any).eventGoalCompletion.create({
      data: {
        goalId: data.goalId,
        teamId: data.teamId || null,
        participantId: data.participantId || null,
        points: data.points,
        position: data.position || null,
        note: data.note || null,
      },
    });
    revalidatePath(`/admin/events/${slug}`);
    return { success: true, completion };
  } catch (error) {
    console.error('Error awarding goal completion:', error);
    return { success: false, error: 'Failed to award completion' };
  }
}

export async function awardBonus(slug: string, data: {
  teamId?: string;
  participantId?: string;
  title: string;
  description?: string;
  points: number;
}) {
  try {
    const event = await (prisma as any).event.findUnique({ where: { slug }, select: { id: true } });
    if (!event) return { success: false, error: 'Event not found' };

    const bonus = await (prisma as any).eventBonus.create({
      data: {
        eventId: event.id,
        teamId: data.teamId || null,
        participantId: data.participantId || null,
        title: data.title,
        description: data.description || null,
        points: data.points,
      },
    });
    revalidatePath(`/admin/events/${slug}`);
    return { success: true, bonus };
  } catch (error) {
    console.error('Error awarding bonus:', error);
    return { success: false, error: 'Failed to award bonus' };
  }
}

export async function approveQRPayment(participantId: string) {
  try {
    const payment = await (prisma as any).eventPayment.update({
      where: { participantId },
      data: {
        status: 'COMPLETED',
        approvedAt: new Date(),
      },
    });
    return { success: true, payment };
  } catch (error) {
    console.error('Error approving payment:', error);
    return { success: false, error: 'Failed to approve payment' };
  }
}

export async function issueCertificate(participantId: string) {
  // Placeholder — certificate issuance is a future expansion
  return { success: true, message: 'Certificate marked as issued' };
}

