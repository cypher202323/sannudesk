// Vercel serverless function: saves pilot sign-ups to Supabase.
// Set SUPABASE_URL and SUPABASE_SERVICE_KEY in Vercel → Settings → Environment Variables.
// Create the table first with the SQL in README.md.

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return res.status(503).json({ error: 'waitlist not configured' });

  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const clean = (v, n) => String(v || '').trim().slice(0, n);
    const row = {
      name: clean(b.name, 80),
      business: clean(b.business, 120),
      type: clean(b.type, 40),
      phone: clean(b.phone, 20)
    };
    if (!row.name || !row.business || !row.phone) return res.status(400).json({ error: 'missing fields' });

    const r = await fetch(`${url}/rest/v1/waitlist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: `Bearer ${key}`,
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(row)
    });
    if (!r.ok) return res.status(502).json({ error: 'save failed' });
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: 'server error' });
  }
}
