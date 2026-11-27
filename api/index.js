export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method === 'GET') return res.status(200).json({ success: true, message: 'VIDXION API en ligne ✅' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const message = body.message || body.prompt || body.text || '';
    if (!message) return res.status(400).json({ success: false, error: 'Message manquant' });
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: message }] }] }) });
        const j = await r.json();
        const txt = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (txt) return res.status(200).json({ success: true, content: txt, text: txt, message: txt });
      } catch(e) {}
    }
    const titre = message;
    const contenu = `# ${titre}\n\n## Introduction\nVoici un document généré par VIDXION sur : ${titre}.\n\n## 1. Définition\n${titre} est un sujet important.\n\n## 2. Causes et enjeux\n- Comprendre les origines\n- Analyser les impacts\n- Identifier les défis\n\n## 3. Exemples concrets\nDes exemples réels montrent l'importance de ${titre}.\n\n## 4. Solutions\nPlusieurs solutions existent pour progresser.\n\n## Conclusion\nEn conclusion, ${titre} mérite notre attention.`;
    return res.status(200).json({ success: true, content: contenu, text: contenu, message: contenu });
  } catch (e) { return res.status(500).json({ success: false, error: e.message }); }
          }
