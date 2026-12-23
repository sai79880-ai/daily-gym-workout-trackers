import { randomUUID, createHash } from 'crypto'
import { ensureDatabase, query } from './db'

const COOKIE = 'gym_session'

function hashToken(token) {
  return createHash('sha256').update(String(token)).digest('hex')
}

export function readCookie(req, name) {
  const raw = String(req.headers.cookie || '')
  const parts = raw.split(';')
  for (const part of parts) {
    const [k, ...rest] = part.trim().split('=')
    if (k === name) return decodeURIComponent(rest.join('=') || '')
  }
  return ''
}

export async function ensurePreviewAccount() {
  await ensureDatabase()
  const email = 'member@gym.local'
  const existing = await query('SELECT id, email FROM accounts WHERE email = $1', [email])
  if (existing.rows[0]) return existing.rows[0]
  const id = randomUUID()
  await query(
    'INSERT INTO accounts (id, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING',
    [id, email, hashToken('preview-member')]
  )
  const row = await query('SELECT id, email FROM accounts WHERE email = $1', [email])
  const account = row.rows[0]
  await query(
    `INSERT INTO fitness_profiles (id, account_id) VALUES ($1, $2)
     ON CONFLICT (account_id) DO NOTHING`,
    [randomUUID(), account.id]
  )
  return account
}

export async function accountFromRequest(req) {
  await ensureDatabase()
  const token = readCookie(req, COOKIE)
  if (token) {
    const found = await query(
      `SELECT a.id, a.email
       FROM sessions s
       JOIN accounts a ON a.id = s.account_id
       WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
      [hashToken(token)]
    )
    if (found.rows[0]) return found.rows[0]
  }
  return ensurePreviewAccount()
}

export async function createSession(res, accountId) {
  await ensureDatabase()
  const token = randomUUID()
  await query(
    'INSERT INTO sessions (id, account_id, token_hash, expires_at) VALUES ($1, $2, $3, NOW() + INTERVAL \'30 days\')',
    [randomUUID(), accountId, hashToken(token)]
  )
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`)
}

export function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`)
}

export { hashToken }
