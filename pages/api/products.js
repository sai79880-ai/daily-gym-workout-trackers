/** Fashion/ecommerce products list */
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

function sanitizeProducts(list) {
  const pool = ["Ceramic Table Lamp","Stoneware Bowl Set","Linen Throw","Oak Side Table","Handthrown Vase","Wool Blanket","Stoneware Mug Set","Woven Market Basket","Brass Desk Lamp","Linen Napkin Set","Ceramic Serving Bowl","Walnut Coffee Table"]
  const photos = {"Ceramic Table Lamp":"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80","Stoneware Bowl Set":"https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80","Linen Throw":"https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80","Oak Side Table":"https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=800&q=80","Handthrown Vase":"https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80","Wool Blanket":"https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80","Stoneware Mug Set":"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80","Woven Market Basket":"https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80","Brass Desk Lamp":"https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80","Linen Napkin Set":"https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80","Ceramic Serving Bowl":"https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80","Walnut Coffee Table":"https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=800&q=80","Basmati Rice 5kg":"https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80","Toor Dal 1kg":"https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80","Fresh Tomatoes 1kg":"https://images.unsplash.com/photo-1546470427-e26264be0b0d?auto=format&fit=crop&w=800&q=80","Farm Fresh Milk 1L":"https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80","Sunflower Oil 1L":"https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80","Whole Wheat Atta 5kg":"https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80","Garam Masala 200g":"https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80","Free-Range Eggs (12)":"https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80","Organic Bananas 1 dozen":"https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80","Amul Butter 500g":"https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80","Filter Coffee Powder 500g":"https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80","Assorted Namkeen 400g":"https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=800&q=80","Silk Slip Dress":"https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80","Oversized Wool Blazer":"https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80","Merino Logo Tee":"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80","Wide-Leg Trousers":"https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80","Double-Breasted Coat":"https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80","Structured Leather Tote":"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80","Cashmere Crew Neck":"https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80","Tailored Oxford Shirt":"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80","Pleated Midi Skirt":"https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80","Suede Ankle Boot":"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80","Quilted Puffer Vest":"https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=800&q=80","Gold Hoop Earrings":"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80","Organic Turmeric Powder":"https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=800&q=80","Cold-Pressed Coconut Oil":"https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80","Ashwagandha Capsules":"https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=800&q=80","Pure A2 Desi Ghee":"https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=800&q=80","Herbal Green Tea":"https://images.unsplash.com/photo-1556678153-d1856a7f71c1?auto=format&fit=crop&w=800&q=80","Organic Amla Juice":"https://images.unsplash.com/photo-1571019614242-c5c5dee9f50e?auto=format&fit=crop&w=800&q=80","Triphala Churna":"https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80","Moringa Leaf Powder":"https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80","Neem Face Wash":"https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80","Sesame Hair Oil":"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80","Tulsi Drops":"https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80","Honey with Ginger":"https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80","Leather Oxford Shoes":"https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80","Suede Chelsea Boots":"https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80","Minimalist Sneakers":"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80","Canvas Court Sneakers":"https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80","Suede Loafers":"https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80","Leather Derby Shoes":"https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=800&q=80","Wireless Earbuds":"https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80","USB-C Hub":"https://images.unsplash.com/photo-1625948515291-69613efd103f?auto=format&fit=crop&w=800&q=80","Portable Charger":"https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80","Bluetooth Speaker":"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80","Mechanical Keyboard":"https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=800&q=80","Desk Monitor Light":"https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80"}
  return (Array.isArray(list) ? list : []).map((p, i) => {
    const name = String(p?.name || '')
    const bad = /store\s*pick\s*\d+|product\s*\d+/i.test(name) || !name.trim()
    const nextName = bad ? pool[i % pool.length] : name
    const current = String(p?.img || p?.image || '')
    const img = photos[nextName] || (current.indexOf('https://images.unsplash.com/') === 0 ? current : photos[pool[i % pool.length]])
    return { ...p, name: nextName, img, image: img }
  })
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
    if (req.method === 'GET') {
      if (usePg()) {
        const rows = await withPg(async (c) => (await c.query('SELECT payload FROM products ORDER BY name')).rows)
        const products = sanitizeProducts(rows.map((r) => r.payload || r))
        if (products.length) return res.status(200).json({ ok: true, products, count: products.length, source: 'postgres' })
      }
      const products = sanitizeProducts(seed.products)
      return res.status(200).json({ ok: true, products, count: products.length, source: 'seed' })
    }
    res.setHeader('Allow', ['GET'])
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    const products = sanitizeProducts(seed.products)
    return res.status(200).json({ ok: true, products, count: products.length, source: 'seed-fallback' })
  }
}
