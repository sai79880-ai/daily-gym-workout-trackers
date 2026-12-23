import { randomUUID } from 'crypto'
import { ensureDatabase, query } from '../../../lib/server/db'
import { accountFromRequest } from '../../../lib/server/session'

function weekStart(date = new Date()) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().slice(0, 10)
}

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST'])
      return res.status(405).json({ error: 'Method not allowed' })
    }
    await ensureDatabase()
    const account = await accountFromRequest(req)
    const profile = (await query('SELECT * FROM fitness_profiles WHERE account_id = $1', [account.id])).rows[0] || {
      goal: 'Build strength',
      days_per_week: 3,
      equipment: 'Full gym',
      dietary_preference: 'Balanced',
      daily_calorie_target: 2200,
      daily_protein_target: 140,
    }
    const start = weekStart()
    const days = Number(profile.days_per_week || 3)
    const workoutDays = ['Push strength', 'Lower body', 'Conditioning', 'Pull strength', 'Mobility']
      .slice(0, Math.max(2, Math.min(5, days)))
      .map((name, index) => ({
        day: index + 1,
        name,
        focus: profile.goal,
        equipment: profile.equipment,
      }))
    const meals = ['Breakfast', 'Lunch', 'Dinner'].map((meal) => ({
      meal,
      preference: profile.dietary_preference,
      calories: Math.round(Number(profile.daily_calorie_target || 2200) / 3),
      protein: Math.round(Number(profile.daily_protein_target || 140) / 3),
    }))
    await query('DELETE FROM workout_plans WHERE account_id = $1 AND week_start = $2', [account.id, start])
    await query('DELETE FROM diet_plans WHERE account_id = $1 AND week_start = $2', [account.id, start])
    const workoutId = randomUUID()
    const dietId = randomUUID()
    await query(
      'INSERT INTO workout_plans (id, account_id, week_start, workout_days) VALUES ($1, $2, $3, $4::jsonb)',
      [workoutId, account.id, start, JSON.stringify(workoutDays)]
    )
    await query(
      'INSERT INTO diet_plans (id, account_id, week_start, planned_meals) VALUES ($1, $2, $3, $4::jsonb)',
      [dietId, account.id, start, JSON.stringify(meals)]
    )
    return res.status(201).json({ ok: true, weekStart: start, workoutDays, meals })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
