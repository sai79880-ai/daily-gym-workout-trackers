import { ensureDatabase, query } from '../../lib/server/db'
import { accountFromRequest } from '../../lib/server/session'

export default async function handler(req, res) {
  try {
    await ensureDatabase()
    const account = await accountFromRequest(req)
    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET'])
      return res.status(405).json({ error: 'Method not allowed' })
    }
    const workouts = await query(
      'SELECT id, week_start, workout_days, created_at FROM workout_plans WHERE account_id = $1 ORDER BY week_start DESC LIMIT 8',
      [account.id]
    )
    const diets = await query(
      'SELECT id, week_start, planned_meals, created_at FROM diet_plans WHERE account_id = $1 ORDER BY week_start DESC LIMIT 8',
      [account.id]
    )
    return res.status(200).json({ ok: true, workoutPlans: workouts.rows, dietPlans: diets.rows })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
