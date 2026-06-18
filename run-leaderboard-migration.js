// Run migration for Statera Leaderboard & Goals system
require('dotenv').config({ path: '.env' });
const pg = require('pg');

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  try {
    // Create enums
    await pool.query(`
      DO $$ BEGIN
        CREATE TYPE "GoalScoringType" AS ENUM ('FIXED', 'POSITIONAL');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log('✅ Created GoalScoringType enum');

    await pool.query(`
      DO $$ BEGIN
        CREATE TYPE "GoalCategory" AS ENUM ('ADMIN', 'HARDWARE', 'ELECTRONICS', 'SOFTWARE', 'INTEGRATION', 'BONUS');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log('✅ Created GoalCategory enum');

    // Create statera_goals table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "statera_goals" (
        "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
        "code" TEXT NOT NULL,
        "title" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "category" "GoalCategory" NOT NULL,
        "scoringType" "GoalScoringType" NOT NULL,
        "maxPoints" INTEGER NOT NULL,
        "positionalPoints" TEXT,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "statera_goals_pkey" PRIMARY KEY ("id")
      );
    `);
    await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS "statera_goals_code_key" ON "statera_goals"("code");`);
    console.log('✅ Created statera_goals table');

    // Create statera_goal_completions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "statera_goal_completions" (
        "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
        "goalId" TEXT NOT NULL,
        "teamId" TEXT NOT NULL,
        "points" INTEGER NOT NULL,
        "position" INTEGER,
        "approvedBy" TEXT,
        "note" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "statera_goal_completions_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "statera_goal_completions_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "statera_goals"("id") ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT "statera_goal_completions_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "statera_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);
    await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS "statera_goal_completions_goalId_teamId_key" ON "statera_goal_completions"("goalId", "teamId");`);
    console.log('✅ Created statera_goal_completions table');

    // Create statera_bonuses table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "statera_bonuses" (
        "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
        "teamId" TEXT NOT NULL,
        "title" TEXT NOT NULL,
        "description" TEXT,
        "points" INTEGER NOT NULL,
        "awardedBy" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "statera_bonuses_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "statera_bonuses_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "statera_teams"("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);
    console.log('✅ Created statera_bonuses table');

    console.log('\n🎉 Leaderboard migration completed successfully!');
  } catch (error) {
    console.error('Migration error:', error);
  } finally {
    await pool.end();
  }
}

main();
