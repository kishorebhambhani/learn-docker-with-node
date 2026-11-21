const express = require('express');
const { Pool } = require('pg');

const app = express();

const PORT = process.env.PORT || 8000;

// Same idea as stage 4: inside Compose, the database is reached by its
// SERVICE NAME ("db"), not by "localhost". Settings come from environment
// variables, so docker-compose.yml is the one place that defines them.
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'postgres',
});

// A pool reports idle-connection problems as "error" events. Without a
// listener Node would crash.
pool.on('error', (err) => console.error(`Database error: ${err.message}`));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Postgres takes a few seconds to initialise on first start. Compose's
// depends_on only waits for the db CONTAINER to start, not for Postgres
// INSIDE it to be ready, so we simply retry until it answers.
async function connectWithRetry(attempts = 30) {
  for (let i = 1; i <= attempts; i++) {
    try {
      await pool.query('SELECT 1');
      console.log('Connected to Postgres');
      return;
    } catch (err) {
      console.log(`Waiting for Postgres (attempt ${i}/${attempts}): ${err.message}`);
      await sleep(2000);
    }
  }
  throw new Error('Could not connect to Postgres');
}

app.get('/', async (req, res) => {
  // Every request stores one row. The rows live in Postgres, which keeps
  // its files in the container's /var/lib/postgresql/data folder, the
  // folder the named volume in docker-compose.yml is attached to.
  await pool.query('INSERT INTO visits DEFAULT VALUES');
  const { rows } = await pool.query('SELECT COUNT(*)::int AS visits FROM visits');
  res.json({
    message: 'Hello from inside a Docker container! - 07-persistent-volumes',
    visits: rows[0].visits,
  });
});

async function start() {
  await connectWithRetry();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS visits (
      id SERIAL PRIMARY KEY,
      visited_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
