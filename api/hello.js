export default function handler(req, res) {
  // Exemple simple : GET retourne un message
  if (req.method === 'GET') {
    return res.status(200).json({ message: "Bonjour depuis l'API Vercel !" });
  }

  // Exemple de traitement POST
  if (req.method === 'POST') {
    const body = req.body || {};
    return res.status(200).json({ received: body });
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).end('Method Not Allowed');
}
