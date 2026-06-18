// src/lib/event-auth.ts
// Clerk-based auth for generic event participants.
// A single Clerk account can register for multiple events.

import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export interface EventSessionPayload {
  clerkId: string;
  participantId: string | null; // null if not yet registered for this event
  email: string;
  name: string;
}

/**
 * Get the current Clerk session + optional participant record for a specific event slug.
 * Returns null if not signed in.
 */
export async function getEventSession(
  eventSlug: string
): Promise<EventSessionPayload | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const participant = await prisma.eventParticipant.findFirst({
    where: {
      clerkId: userId,
      event: { slug: eventSlug },
    },
    select: { id: true, email: true, name: true },
  });

  if (participant) {
    return {
      clerkId: userId,
      participantId: participant.id,
      email: participant.email,
      name: participant.name,
    };
  }

  const user = await currentUser();
  return {
    clerkId: userId,
    participantId: null,
    email: user?.emailAddresses[0]?.emailAddress || "",
    name: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
  };
}

/**
 * Get session only if the user has completed registration for the event.
 */
export async function getEventParticipantSession(eventSlug: string) {
  const session = await getEventSession(eventSlug);
  if (!session || !session.participantId) return null;
  return { ...session, participantId: session.participantId as string };
}
