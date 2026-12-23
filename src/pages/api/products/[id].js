/** Product detail */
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

  if (req.method === 'GET') {
    const id = String(req.query.id || '')
    if (usePg()) {
      try {
        const row = await withPg(async (c) => (await c.query('SELECT payload FROM products WHERE id = $1', [id])).rows[0])
        if (row?.payload) return res.status(200).json({ ok: true, product: row.payload, source: 'postgres' })
      } catch (_) {}
    }
    const products = Array.isArray(seed.products) ? seed.products : []
    const product = products.find((x) => String(x.id) === id) || null
    if (!product) return res.status(404).json({ error: 'Product not found' })
    return res.status(200).json({ ok: true, product })
  }
  res.setHeader('Allow', ['GET'])
  return res.status(405).json({ error: 'Method not allowed' })
}
