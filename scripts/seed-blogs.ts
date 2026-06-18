/**
 * scripts/seed-blogs.ts
 *
 * Seeds the Blog table with all entries from src/data/blogData.ts.
 *
 * Run with:
 *   PATH="$HOME/.nvm/versions/node/v22.20.0/bin:$PATH" \
 *   npx tsx --env-file=.env scripts/seed-blogs.ts
 *
 * Or if you have a .env.local:
 *   PATH="$HOME/.nvm/versions/node/v22.20.0/bin:$PATH" \
 *   npx tsx --env-file=.env.local scripts/seed-blogs.ts
 */

import { PrismaClient } from '../src/generated/client';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { blogPosts } from '../src/data/blogData';

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as any);

// ── helpers ────────────────────────────────────────────────────────────────

/** Parse readTime string like "6 min read" → integer minutes */
function parseReadTime(s: string): number {
  const match = s.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 5;
}

/** Upsert a Tag and return its id */
async function upsertTag(name: string): Promise<string> {
  const tag = await prisma.tag.upsert({
    where: { name },
    update: {},
    create: { name },
    select: { id: true },
  });
  return tag.id;
}

/**
 * Find or create a fallback "JUMTC" member used when an author name doesn't
 * match any real Member row.  This avoids a FK violation.
 */
async function getOrCreateFallbackMember(): Promise<string> {
  // Try to find an existing placeholder
  const existing = await prisma.member.findFirst({
    where: { name: 'JUMTC' },
    select: { id: true },
  });
  if (existing) return existing.id;

  // Find the first available team to satisfy the FK
  const team = await prisma.team.findFirst({ select: { id: true } });
  if (!team) {
    throw new Error(
      'No Team rows found in the database. ' +
        'Please seed a team first before running this script.'
    );
  }

  // Create the placeholder member
  const member = await prisma.member.create({
    data: {
      userId: 'placeholder-jumtc',
      memberId: 'JUMTC-0000',
      name: 'JUMTC',
      email: 'jumtc@jaduniv.edu.in',
      phone: '0000000000',
      batch: '2024',
      role: 'ADMIN' as any,
      designation: 'MEMBER' as any,
      teamId: team.id,
    },
    select: { id: true },
  });
  return member.id;
}

// ── main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\nSeeding ${blogPosts.length} blog(s) into the database…\n`);

  const fallbackId = await getOrCreateFallbackMember();

  for (const post of blogPosts) {
    // 1. Upsert tags
    const tagIds = await Promise.all(post.tags.map(upsertTag));

    // 2. Resolve author → find by name, fall back to placeholder
    const authorMember = await prisma.member.findFirst({
      where: { name: { equals: post.author, mode: 'insensitive' } },
      select: { id: true },
    });
    const authorId = authorMember?.id ?? fallbackId;

    // 3. Upsert blog by slug
    await prisma.blog.upsert({
      where: { slug: post.id },
      update: {
        title:     post.title,
        excerpt:   post.excerpt,
        content:   post.content,
        readTime:  parseReadTime(post.readTime),
        category:  post.category,
        image:     post.image,
        date:      post.date,
        published: true,
        authorId,
        tags: {
          set: tagIds.map((id) => ({ id })),
        },
      },
      create: {
        title:     post.title,
        slug:      post.id,          // static id  →  URL slug
        excerpt:   post.excerpt,
        content:   post.content,
        readTime:  parseReadTime(post.readTime),
        category:  post.category,
        image:     post.image,
        date:      post.date,
        published: true,
        authorId,
        tags: {
          connect: tagIds.map((id) => ({ id })),
        },
      },
    });

    console.log(`  ✔  "${post.title.slice(0, 60)}…"`);
  }

  console.log('\nDone!\n');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
