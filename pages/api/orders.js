/** Create order — persists to Postgres when available */
  let seed = { products: [], categories: [], orders: [] }
  try {
    const b64 = process.env.SEED_DATA_JSON_B64 || ''
    if (b64) seed = { ...seed, ...JSON.parse(Buffer.from(b64, 'base64').toString('utf8')) }
  } catch (_) {}
  if (!global.__devflow_cart__) global.__devflow_cart__ = []
  if (!global.__devflow_orders__) global.__devflow_orders__ = Array.isArray(seed.orders) ? seed.orders.slice() : []
  function usePg() {
    return String(process.env.DFH_DB_MODE || '').toLowerCase() === 'postgres' &&
      Boolean(process.env.DATABASE_URL && process.env.DFH_DB_SCHEMA)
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
    const client = new Client({ connectionString: cs })
    await client.connect()
    try {
      await client.query('SET search_path TO "' + String(process.env.DFH_DB_SCHEMA).replace(/"/g, '') + '", public')
      await client.query('CREATE TABLE IF NOT EXISTS app_records (id TEXT PRIMARY KEY, collection TEXT NOT NULL DEFAULT \'items\', payload JSONB NOT NULL DEFAULT \'{}\'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())')
      return await fn(client)
    } finally {
      try { await client.end() } catch (_) {}
    }
  }

export default async function handler(req, res) {
  
  let seed = { products: [], categories: [], orders: [] }
  try {
    const b64 = process.env.SEED_DATA_JSON_B64 || ''
    if (b64) seed = { ...seed, ...JSON.parse(Buffer.from(b64, 'base64').toString('utf8')) }
  } catch (_) {}
  if (!global.__devflow_cart__) global.__devflow_cart__ = []
  if (!global.__devflow_orders__) global.__devflow_orders__ = Array.isArray(seed.orders) ? seed.orders.slice() : []
  function usePg() {
    return String(process.env.DFH_DB_MODE || '').toLowerCase() === 'postgres' &&
      Boolean(process.env.DATABASE_URL && process.env.DFH_DB_SCHEMA)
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
    const client = new Client({ connectionString: cs })
    await client.connect()
    try {
      await client.query('SET search_path TO "' + String(process.env.DFH_DB_SCHEMA).replace(/"/g, '') + '", public')
      await client.query('CREATE TABLE IF NOT EXISTS app_records (id TEXT PRIMARY KEY, collection TEXT NOT NULL DEFAULT \'items\', payload JSONB NOT NULL DEFAULT \'{}\'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())')
      return await fn(client)
    } finally {
      try { await client.end() } catch (_) {}
    }
  }

  try {
    if (req.method === 'POST') {
      const body = req.body || {}
      const id = 'ord_' + Date.now().toString(36)
      const order = {
        id,
        email: String(body.email || 'guest@example.com'),
        name: String(body.name || 'Guest'),
        total: Number(body.total) || 0,
        items: body.items || global.__devflow_cart__ || [],
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      }
      if (usePg()) {
        await withPg(async (c) => {
          await c.query(
            'INSERT INTO orders (id, email, total, status, payload) VALUES ($1, $2, $3, $4, $5::jsonb)',
            [id, order.email, order.total, order.status, JSON.stringify(order)]
          )
        })
      }
      global.__devflow_orders__.push(order)
      global.__devflow_cart__ = []
      return res.status(201).json({ ok: true, order, source: usePg() ? 'postgres' : 'memory' })
    }
    if (req.method === 'GET') {
      if (usePg()) {
        const rows = await withPg(async (c) => (await c.query('SELECT payload FROM orders ORDER BY created_at DESC')).rows)
        const orders = rows.map((r) => r.payload).filter(Boolean)
        if (orders.length) return res.status(200).json({ ok: true, orders, source: 'postgres' })
      }
      return res.status(200).json({ ok: true, orders: global.__devflow_orders__, source: 'memory' })
    }
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
