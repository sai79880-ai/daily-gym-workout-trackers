/** Universal CRUD records (DoD dataPersists) */
function usePg() {
  return Boolean(process.env.DATABASE_URL)
}

async function withPg(fn) {
  const { Client } = require('pg')
  let cs = String(process.env.DATABASE_URL || '')
  try {
    const u = new URL(cs)
    u.searchParams.delete('schema')
    u.searchParams.delete('options')
    if (!u.searchParams.get('sslmode')) u.searchParams.set('sslmode', 'require')
    cs = u.toString()
  } catch (_) {}
  const client = new Client({ connectionString: cs, ssl: { rejectUnauthorized: false } })
  await client.connect()
  try {
    const schema = String(process.env.DFH_DB_SCHEMA || 'public').replace(/"/g, '')
    await client.query('SET search_path TO "' + schema + '", public')
    await client.query('CREATE TABLE IF NOT EXISTS app_records (id TEXT PRIMARY KEY, collection TEXT NOT NULL DEFAULT \'items\', payload JSONB NOT NULL DEFAULT \'{}\'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())')
    return await fn(client)
  } finally {
    try { await client.end() } catch (_) {}
  }
}

export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const body = req.body || {}
      const id = String(body.id || ('rec_' + Date.now().toString(36)))
      const collection = String(body.collection || 'items')
      const payload = body.payload && typeof body.payload === 'object' ? body.payload : body
      if (usePg()) {
        await withPg(async (c) => {
          await c.query(
            `INSERT INTO app_records (id, collection, payload) VALUES ($1, $2, $3::jsonb)
             ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
            [id, collection, JSON.stringify(payload)]
          )
        })
        return res.status(201).json({ ok: true, id, collection, source: 'postgres' })
      }
      if (!global.__devflow_records__) global.__devflow_records__ = []
      global.__devflow_records__.push({ id, collection, payload })
      return res.status(201).json({ ok: true, id, collection, source: 'memory' })
    }
    if (req.method === 'GET') {
      const id = req.query.id ? String(req.query.id) : null
      const collection = req.query.collection ? String(req.query.collection) : null
      if (usePg()) {
        if (id) {
          const row = await withPg(async (c) => (await c.query('SELECT * FROM app_records WHERE id = $1', [id])).rows[0])
          if (!row) return res.status(404).json({ error: 'Not found' })
          return res.status(200).json({ ok: true, record: row, source: 'postgres' })
        }
        const rows = await withPg(async (c) => {
          if (collection) {
            return (await c.query('SELECT * FROM app_records WHERE collection = $1 ORDER BY created_at DESC', [collection])).rows
          }
          return (await c.query('SELECT * FROM app_records ORDER BY created_at DESC LIMIT 100')).rows
        })
        return res.status(200).json({ ok: true, records: rows, source: 'postgres' })
      }
      const mem = global.__devflow_records__ || []
      const filtered = id ? mem.filter((r) => r.id === id) : collection ? mem.filter((r) => r.collection === collection) : mem
      return res.status(200).json({ ok: true, records: filtered, source: 'memory' })
    }
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
