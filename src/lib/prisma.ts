// src/lib/prisma.ts
import { PrismaClient } from '@/generated/client';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const { Pool } = pg;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ 
  adapter 
} as any);

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}