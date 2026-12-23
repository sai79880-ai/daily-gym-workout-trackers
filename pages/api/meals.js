import { randomUUID } from 'crypto'
import { ensureDatabase, query } from '../../lib/server/db'
import { accountFromRequest } from '../../lib/server/session'

export default async function handler(req, res) {
  try {
    await ensureDatabase()
    const account = await accountFromRequest(req)
    if (req.method === 'GET') {
      const meals = await query(
        `SELECT id, name, date, meal_type, calories, protein, carbohydrates, fat, created_at
         FROM meal_entries WHERE account_id = $1
         ORDER BY date DESC, created_at DESC`,
        [account.id]
      )
      return res.status(200).json({ ok: true, meals: meals.rows })
    }
    if (req.method === 'POST') {
      const body = req.body || {}
      const name = String(body.name || '').trim()
      if (!name) return res.status(400).json({ error: 'Meal name is required' })
      const id = randomUUID()
      await query(
        `INSERT INTO meal_entries (id, account_id, name, date, meal_type, calories, protein, carbohydrates, fat)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          id,
          account.id,
          name,
          String(body.date || new Date().toISOString().slice(0, 10)),
          String(body.meal_type || body.mealType || 'meal'),
          Number(body.calories || 0),
          Number(body.protein || 0),
          Number(body.carbohydrates || body.carbs || 0),
          Number(body.fat || 0),
        ]
      )
      return res.status(201).json({ ok: true, id })
    }
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
