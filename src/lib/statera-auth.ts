// src/lib/statera-auth.ts
// Clerk-based auth for Statera 2.0 participants
// Replaces the old JWT-based auth — Clerk handles sessions, we just look up the participant.

import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export interface StateraSessionPayload {
  clerkId: string;
  participantId: string | null;
  email: string;
  name: string;
}

/**
 * Get the current Statera session from Clerk.
 * Returns the Clerk user info + linked participant ID (if registered).
 * Returns null if not signed in.
 */
export async function getStateraSession(): Promise<StateraSessionPayload | null> {
  const { userId } = await auth();
  if (!userId) return null;

  // Look up participant linked to this Clerk user
  const participant = await prisma.stateraParticipant.findUnique({
    where: { clerkId: userId },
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

  // User is signed in via Clerk but hasn't completed Statera registration yet
  const user = await currentUser();
  return {
    clerkId: userId,
    participantId: null,
    email: user?.emailAddresses[0]?.emailAddress || "",
    name: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
  };
}

/**
 * Get the current Statera session, but only if the participant has completed registration.
 * Returns null if not signed in OR if they haven't finished the registration form.
 */
export async function getStateraParticipantSession() {
  const session = await getStateraSession();
  if (!session || !session.participantId) return null;
  return { ...session, participantId: session.participantId as string };
}
