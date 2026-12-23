import { randomUUID } from 'crypto'
import { ensureDatabase, query } from '../../lib/server/db'
import { accountFromRequest } from '../../lib/server/session'

export default async function handler(req, res) {
  try {
    await ensureDatabase()
    const account = await accountFromRequest(req)
    if (req.method === 'GET') {
      const workouts = await query(
        'SELECT id, name, date, notes, created_at FROM workouts WHERE account_id = $1 ORDER BY date DESC, created_at DESC',
        [account.id]
      )
      const exercises = await query(
        `SELECT e.id, e.workout_id, e.name, e.sets, e.reps, e.duration, e.date
         FROM exercise_sessions e
         JOIN workouts w ON w.id = e.workout_id
         WHERE w.account_id = $1
         ORDER BY e.date DESC`,
        [account.id]
      )
      const byWorkout = new Map()
      for (const row of exercises.rows) {
        const list = byWorkout.get(row.workout_id) || []
        list.push(row)
        byWorkout.set(row.workout_id, list)
      }
      return res.status(200).json({
        ok: true,
        workouts: workouts.rows.map((row) => ({ ...row, exercises: byWorkout.get(row.id) || [] })),
      })
    }
    if (req.method === 'POST') {
      const body = req.body || {}
      const name = String(body.name || '').trim()
      if (!name) return res.status(400).json({ error: 'Workout name is required' })
      const date = String(body.date || new Date().toISOString().slice(0, 10))
      const id = randomUUID()
      await query(
        'INSERT INTO workouts (id, account_id, name, date, notes) VALUES ($1, $2, $3, $4, $5)',
        [id, account.id, name, date, String(body.notes || '')]
      )
      const exerciseName = String(body.exercise || body.exerciseName || '').trim()
      if (exerciseName) {
        await query(
          'INSERT INTO exercise_sessions (id, workout_id, name, sets, reps, duration, date) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [
            randomUUID(),
            id,
            exerciseName,
            Number(body.sets || 1),
            Number(body.reps || 1),
            Number(body.duration || body.minutes || 0),
            date,
          ]
        )
      }
      return res.status(201).json({ ok: true, id })
    }
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
