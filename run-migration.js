// Run a raw SQL migration
require('dotenv').config({ path: '.env' });
const pg = require('pg');

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  
  try {
    // Add institutionName column if it doesn't exist
    await pool.query(`
      ALTER TABLE statera_participants 
      ADD COLUMN IF NOT EXISTS "institutionName" TEXT;
    `);
    console.log('Migration successful: Added institutionName column');
  } catch (error) {
    console.error('Migration error:', error);
  } finally {
    await pool.end();
  }
}

main();
