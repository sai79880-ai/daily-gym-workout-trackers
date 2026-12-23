import { randomUUID } from 'crypto'
import { ensureDatabase, query } from '../../lib/server/db'
import { accountFromRequest } from '../../lib/server/session'

export default async function handler(req, res) {
  try {
    await ensureDatabase()
    const account = await accountFromRequest(req)
    if (req.method === 'GET') {
      const profile = (await query('SELECT * FROM fitness_profiles WHERE account_id = $1', [account.id])).rows[0] || null
      return res.status(200).json({ ok: true, account: { email: account.email }, profile })
    }
    if (req.method === 'PUT' || req.method === 'PATCH' || req.method === 'POST') {
      const body = req.body || {}
      await query(
        `INSERT INTO fitness_profiles (id, account_id, goal, days_per_week, equipment, dietary_preference, daily_calorie_target, daily_protein_target)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (account_id) DO UPDATE SET
           goal = EXCLUDED.goal,
           days_per_week = EXCLUDED.days_per_week,
           equipment = EXCLUDED.equipment,
           dietary_preference = EXCLUDED.dietary_preference,
           daily_calorie_target = EXCLUDED.daily_calorie_target,
           daily_protein_target = EXCLUDED.daily_protein_target`,
        [
          randomUUID(),
          account.id,
          String(body.goal || 'Build strength'),
          Number(body.days_per_week || body.daysPerWeek || 3),
          String(body.equipment || 'Full gym'),
          String(body.dietary_preference || body.dietaryPreference || 'Balanced'),
          Number(body.daily_calorie_target || body.dailyCalorieTarget || 2200),
          Number(body.daily_protein_target || body.dailyProteinTarget || 140),
        ]
      )
      const profile = (await query('SELECT * FROM fitness_profiles WHERE account_id = $1', [account.id])).rows[0]
      return res.status(200).json({ ok: true, profile })
    }
    res.setHeader('Allow', ['GET', 'PUT', 'PATCH', 'POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
