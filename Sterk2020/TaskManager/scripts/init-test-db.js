const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require(require.resolve('pg', {
  paths: [path.join(__dirname, '..', 'backend')]
}));

const database = process.env.DB_NAME || 'taskmanager_test';
if (!/test/i.test(database)) {
  throw new Error(`Refusing to initialize non-test database: ${database}`);
}

const pool = new Pool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  database,
  user: process.env.DB_USER || 'taskuser',
  password: process.env.DB_PASSWORD || 'taskpass'
});

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'database', 'init.sql'), 'utf8');
  await pool.query(sql);
  console.log(`[PASS] Initialized isolated database: ${database}`);
}

main()
  .catch(error => {
    console.error('[FAIL] Test database initialization:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
