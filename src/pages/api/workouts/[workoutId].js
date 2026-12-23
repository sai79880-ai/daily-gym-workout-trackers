/** Auto-generated stub for /api/workouts/{workoutId} — extend during agent build. */
const seedB64 = process.env.SEED_DATA_JSON_B64 || '';

export default function handler(req, res) {

  let seed = {}
  try {
    if (seedB64) seed = JSON.parse(Buffer.from(seedB64, 'base64').toString('utf8'))
  } catch (_) {}

  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, path: "/api/workouts/{workoutId}", data: seed });
  }
  if (req.method === 'PUT' || req.method === 'PATCH') {
    return res.status(200).json({ ok: true, path: "/api/workouts/{workoutId}", updated: true });
  }
  if (req.method === 'DELETE') {
    return res.status(204).end();
  }
  res.setHeader('Allow', ["GET","PUT","PATCH","DELETE"]);
  return res.status(405).json({ error: "Method not allowed" });
}