require('dotenv').config({ path: '.env' });
const pg = require('pg');
const fs = require('fs');

async function main() {
  const pool = new pg.Pool({ 
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 15000,
    ssl: { rejectUnauthorized: false },
  });
  
  // Run migration
  console.log('Running migration...');
  const sql = fs.readFileSync('prisma/migrations/20260303200000_add_qr_payment_mode/migration.sql', 'utf8');
  try {
    await pool.query(sql);
    console.log('Migration applied successfully!');
  } catch (e) {
    console.error('Migration error:', e.message);
  }

  // Verify columns
  const result = await pool.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_name = 'statera_payments' 
    AND column_name IN ('qrTransactionId', 'approvedAt')
  `);
  console.log('QR payment columns:', result.rows.map(r => r.column_name));

  const tables = await pool.query(`
    SELECT tablename FROM pg_tables WHERE tablename = 'statera_settings'
  `);
  console.log('statera_settings table:', tables.rows.length > 0 ? 'EXISTS' : 'MISSING');

  await pool.end();
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
