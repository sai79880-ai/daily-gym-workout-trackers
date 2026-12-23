import { ensureDatabase, query } from '../../../lib/server/db'
import { createSession, hashToken } from '../../../lib/server/session'

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST'])
      return res.status(405).json({ error: 'Method not allowed' })
    }
    await ensureDatabase()
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const found = await query('SELECT id, email, password_hash FROM accounts WHERE email = $1', [email])
    const account = found.rows[0]
    if (!account || account.password_hash !== hashToken(password)) {
      return res.status(401).json({ error: 'Email or password is incorrect' })
    }
    await createSession(res, account.id)
    return res.status(200).json({ ok: true, email: account.email })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
