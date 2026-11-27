export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method === 'GET') return res.status(200).json({ success: true, message: 'VIDXION API en ligne ✅' });

  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'Methode non autorisee' });

  try {
    const { message } = req.body || {};
    if (!message) return res.status(400).json({ success: false, error: 'Message manquant' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ success: false, error: 'GEMINI_API_KEY manquante dans Vercel' });

    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: `Tu es VIDXION, un assistant scolaire. Reponds en francais. Demande: ${message}` }] }] })
    });

    const data = await r.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Pas de reponse de Gemini';

    return res.status(200).json({
      success: true,
      result: {
        understanding: { objective: message },
        content: text,
        suggestions: ['Demande un plan detaille', 'Demande une version plus courte', 'Demande un PDF']
      }
    });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}
