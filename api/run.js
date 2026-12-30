// Vercel function: forwards requests to Google Apps Script.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const r = await fetch(process.env.GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(req.body)
    });
    res.status(200).json(await r.json());
  } catch (e) {
    res.status(502).json({ error: 'Cannot reach Apps Script. Check GAS_URL and the deployment access.' });
  }
};
