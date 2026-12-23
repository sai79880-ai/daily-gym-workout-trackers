import { Pool } from 'pg';

const globalForDb = globalThis;
export const pool = globalForDb.__gymDietPool || new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false } });
if (process.env.NODE_ENV !== 'production') globalForDb.__gymDietPool = pool;

let ready;
export function ensureDatabase() {
  if (!ready) ready = (async () => {
    await pool.query(`CREATE TABLE IF NOT EXISTS accounts (id UUID PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
      CREATE TABLE IF NOT EXISTS sessions (id UUID PRIMARY KEY, account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, token_hash TEXT UNIQUE NOT NULL, expires_at TIMESTAMPTZ NOT NULL);
      CREATE TABLE IF NOT EXISTS fitness_profiles (id UUID PRIMARY KEY, account_id UUID UNIQUE NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, goal TEXT NOT NULL DEFAULT 'Build strength', days_per_week INTEGER NOT NULL DEFAULT 3, equipment TEXT NOT NULL DEFAULT 'Full gym', dietary_preference TEXT NOT NULL DEFAULT 'Balanced', daily_calorie_target INTEGER NOT NULL DEFAULT 2200, daily_protein_target INTEGER NOT NULL DEFAULT 140);
      CREATE TABLE IF NOT EXISTS workout_plans (id UUID PRIMARY KEY, account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, week_start DATE NOT NULL, workout_days JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW());
      CREATE TABLE IF NOT EXISTS diet_plans (id UUID PRIMARY KEY, account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, week_start DATE NOT NULL, planned_meals JSONB NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW());
      CREATE TABLE IF NOT EXISTS workouts (id UUID PRIMARY KEY, account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, name TEXT NOT NULL, date DATE NOT NULL, notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ DEFAULT NOW());
      CREATE TABLE IF NOT EXISTS exercise_sessions (id UUID PRIMARY KEY, workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE, name TEXT NOT NULL, sets INTEGER NOT NULL DEFAULT 1, reps INTEGER NOT NULL DEFAULT 1, duration INTEGER NOT NULL DEFAULT 0, date DATE NOT NULL);
      CREATE TABLE IF NOT EXISTS meal_entries (id UUID PRIMARY KEY, account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, name TEXT NOT NULL, date DATE NOT NULL, meal_type TEXT NOT NULL, calories INTEGER NOT NULL DEFAULT 0, protein NUMERIC NOT NULL DEFAULT 0, carbohydrates NUMERIC NOT NULL DEFAULT 0, fat NUMERIC NOT NULL DEFAULT 0, created_at TIMESTAMPTZ DEFAULT NOW());
      CREATE INDEX IF NOT EXISTS sessions_account_idx ON sessions(account_id);
      CREATE INDEX IF NOT EXISTS workouts_account_date_idx ON workouts(account_id,date);
      CREATE INDEX IF NOT EXISTS meals_account_date_idx ON meal_entries(account_id,date);`);
  })().catch(error => { ready = null; throw error; });
  return ready;
}
export const query = (text, values) => pool.query(text, values);
