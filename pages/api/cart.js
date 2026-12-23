/** Cart */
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

export default function handler(req, res) {
  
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

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, items: global.__devflow_cart__ })
  }
  if (req.method === 'POST') {
    const body = req.body || {}
    const productId = String(body.productId || body.id || '')
    const quantity = Math.max(1, Number(body.quantity) || 1)
    const existing = global.__devflow_cart__.find((i) => String(i.productId) === productId)
    if (existing) existing.quantity += quantity
    else global.__devflow_cart__.push({ productId, quantity, size: body.size || null, color: body.color || null })
    return res.status(201).json({ ok: true, items: global.__devflow_cart__ })
  }
  if (req.method === 'DELETE') {
    global.__devflow_cart__ = []
    return res.status(200).json({ ok: true, items: [] })
  }
  res.setHeader('Allow', ['GET', 'POST', 'DELETE'])
  return res.status(405).json({ error: 'Method not allowed' })
}
