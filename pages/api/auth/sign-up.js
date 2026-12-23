import { randomUUID } from 'crypto'
import { ensureDatabase, query } from '../../../lib/server/db'
import { hashToken } from '../../../lib/server/session'

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST'])
      return res.status(405).json({ error: 'Method not allowed' })
    }
    await ensureDatabase()
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    if (!email || !email.includes('@') || password.length < 6) {
      return res.status(400).json({ error: 'Email and a password of at least 6 characters are required' })
    }
    const id = randomUUID()
    try {
      await query('INSERT INTO accounts (id, email, password_hash) VALUES ($1, $2, $3)', [id, email, hashToken(password)])
    } catch (err) {
      if (String(err.message || '').includes('accounts_email_key') || String(err.code) === '23505') {
        return res.status(409).json({ error: 'That email already has an account' })
      }
      throw err
    }
    await query(
      'INSERT INTO fitness_profiles (id, account_id) VALUES ($1, $2) ON CONFLICT (account_id) DO NOTHING',
      [randomUUID(), id]
    )
    return res.status(201).json({ ok: true, email, next: '/login' })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
