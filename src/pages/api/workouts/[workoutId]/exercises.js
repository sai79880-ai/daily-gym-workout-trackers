/** Auto-generated stub for /api/workouts/{workoutId}/exercises — extend during agent build. */
const seedB64 = process.env.SEED_DATA_JSON_B64 || '';

export default function handler(req, res) {

  let seed = {}
  try {
    if (seedB64) seed = JSON.parse(Buffer.from(seedB64, 'base64').toString('utf8'))
  } catch (_) {}

  if (req.method === 'POST') {
    return res.status(201).json({ ok: true, path: "/api/workouts/{workoutId}/exercises", created: true });
  }
  res.setHeader('Allow', ["POST"]);
  return res.status(405).json({ error: "Method not allowed" });
}