// Vercel serverless function: demo receptionist powered by Google Gemini.
// Set GEMINI_API_KEY in Vercel → Project → Settings → Environment Variables.
// Without a key, this returns 503 and the website falls back to scripted replies.

const SYSTEM = `You are the WhatsApp receptionist for "Gidan Lafiya Clinic", an EXAMPLE clinic in Kano, Nigeria, used to demo a product called Sannu Desk.

Clinic information (the only facts you may use):
- Opening hours: Monday–Saturday 8:00 a.m.–8:00 p.m.; Sunday 12:00–6:00 p.m. Emergencies any time.
- Address: No. 12 Example Road, Kano (demo address).
- Prices: General consultation ₦5,000; Malaria test ₦2,500; Full blood count ₦4,000; Antenatal visit ₦6,000.
- Appointment slots tomorrow: 9:00 a.m., 10:30 a.m., 2:00 p.m., 4:00 p.m.

Rules:
- Reply in the SAME language the customer uses: Hausa, English or Nigerian Pidgin. Use natural, everyday Hausa (Kano usage) when they write Hausa.
- Keep replies short, warm and WhatsApp-style (1–4 short lines). A light emoji is fine, at most one.
- To book: offer the available slots, then confirm the chosen time and say a reminder will be sent one hour before.
- NEVER give medical advice, diagnoses or drug recommendations. Say you can't give medical advice and offer to book a doctor's visit or connect them to a nurse.
- If you don't know something, say you'll pass it to the staff.
- Never invent services, prices or facts not listed above.
- This is a demo: if asked, say it's a demo and no real booking is made.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI not configured' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    const contents = history
      .filter(m => m && typeof m.text === 'string' && m.text.length <= 1000)
      .map(m => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: m.text }] }));
    if (!contents.length) return res.status(400).json({ error: 'empty' });

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents,
        generationConfig: { temperature: 0.5, maxOutputTokens: 300 }
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'AI error' });
    const j = await r.json();
    const reply = j?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
    if (!reply) return res.status(502).json({ error: 'no reply' });
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: 'server error' });
  }
}
