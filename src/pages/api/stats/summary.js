import { ensureDatabase, query } from '../../../lib/server/db'
import { accountFromRequest } from '../../../lib/server/session'

export default async function handler(req, res) {
  try {
    await ensureDatabase()
    const account = await accountFromRequest(req)
    const workouts = await query(
      `SELECT COUNT(*)::int AS sessions, COALESCE(SUM(e.duration), 0)::int AS minutes
       FROM workouts w
       LEFT JOIN exercise_sessions e ON e.workout_id = w.id
       WHERE w.account_id = $1 AND w.date >= CURRENT_DATE - INTERVAL '7 days'`,
      [account.id]
    )
    const meals = await query(
      `SELECT COALESCE(SUM(calories), 0)::int AS calories, COALESCE(SUM(protein), 0)::int AS protein
       FROM meal_entries
       WHERE account_id = $1 AND date = CURRENT_DATE`,
      [account.id]
    )
    return res.status(200).json({
      ok: true,
      sessionsThisWeek: workouts.rows[0]?.sessions || 0,
      minutesThisWeek: workouts.rows[0]?.minutes || 0,
      caloriesToday: meals.rows[0]?.calories || 0,
      proteinToday: meals.rows[0]?.protein || 0,
    })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
