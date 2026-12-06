import { pool } from "./database.js";

export async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS decisions (
      id UUID PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT DEFAULT '',
      analysis JSONB NOT NULL,
      analysis_stale BOOLEAN NOT NULL DEFAULT FALSE,
      status VARCHAR(50) DEFAULT 'in_progress',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  console.log("Decisions table is ready!");

  await pool.query(`
    ALTER TABLE decisions
    ADD COLUMN IF NOT EXISTS analysis_stale BOOLEAN NOT NULL DEFAULT FALSE;
  `);

  await pool.query(`
    ALTER TABLE decisions
    ADD COLUMN IF NOT EXISTS challenge JSONB;
  `);

  console.log("Challenge column is ready!");

  await pool.query(`
    ALTER TABLE decisions
    ADD COLUMN IF NOT EXISTS simulator JSONB;
  `);

  console.log("Simulator column is ready!");

  await pool.query(`
    ALTER TABLE decisions
    ADD COLUMN IF NOT EXISTS clarification JSONB;
  `);

  await pool.query(`
  ALTER TABLE decisions
  ADD COLUMN IF NOT EXISTS recommendation JSONB;
`);
  await pool.query(`
  ALTER TABLE decisions
  ADD COLUMN IF NOT EXISTS options JSONB DEFAULT '[]'::jsonb;
`);

  console.log("Options column is ready!");

  console.log("Recommendation column is ready!");

  console.log("Clarification column is ready!");
  await pool.query(`
  ALTER TABLE decisions
  ADD COLUMN IF NOT EXISTS comparison JSONB;
`);

  console.log("Comparison column is ready!");
}
