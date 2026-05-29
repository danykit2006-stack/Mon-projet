import { supabase } from './supabaseClient.js';

async function getSession(token) {
  const { data, error } = await supabase.from('sessions').select('user_id').eq('token', token).limit(1);
  if (error) {
    console.error(error);
    return null;
  }
  return data?.[0] ?? null;
}

export default async function handler(req, res) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();

  if (!token) {
    return res.status(401).json({ error: 'Authorization required' });
  }

  const session = await getSession(token);
  if (!session) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('presences').select('*').order('date', { ascending: false }).order('heure', { ascending: false });
    if (error) {
      console.error(error);
      return res.status(500).json({ error: 'database error' });
    }
    return res.status(200).json({ presences: data || [] });
  }

  if (req.method === 'POST') {
    const body = req.body || {};
    const matricule = body.matricule;
    if (!matricule) {
      return res.status(400).json({ error: 'matricule required' });
    }

    const { data: existingUser, error: userError } = await supabase.from('users').select('nom,post_nom,matricule').eq('matricule', matricule).limit(1);
    if (userError) {
      console.error(userError);
      return res.status(500).json({ error: 'database error' });
    }

    let nom = body.nom || '';
    let prenom = body.prenom || '';
    if (existingUser?.[0]) {
      nom = nom || existingUser[0].nom || '';
      prenom = prenom || existingUser[0].post_nom || '';
    }

    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const heure = now.toTimeString().split(' ')[0];

    const { data: already, error: existError } = await supabase.from('presences').select('id').eq('matricule', matricule).eq('date', date).limit(1);
    if (existError) {
      console.error(existError);
      return res.status(500).json({ error: 'database error' });
    }
    if (already.length > 0) {
      return res.status(409).json({ error: 'already exists for today' });
    }

    const { data, error } = await supabase.from('presences').insert([
      { nom, prenom, matricule, date, heure }
    ]).select('*').single();

    if (error) {
      console.error(error);
      return res.status(500).json({ error: 'database error' });
    }

    return res.status(201).json({ presence: data });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).end('Method Not Allowed');
}
