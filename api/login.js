import crypto from 'crypto';
import { supabase } from './supabaseClient.js';

const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const body = req.body || {};
  const { username, password, matricule } = body;

  if ((!username && !matricule) || !password) {
    return res.status(400).json({ error: 'missing credentials' });
  }

  let query = supabase.from('users').select('*').limit(1);
  if (matricule) {
    query = query.eq('matricule', matricule);
  } else {
    query = query.or(`matricule.eq.${username},username.eq.${username},email.eq.${username}`);
  }

  const { data: users, error } = await query;
  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'database error' });
  }

  const user = users?.[0];
  if (!user || user.password !== hashPassword(password)) {
    return res.status(401).json({ error: 'invalid credentials' });
  }

  const token = crypto.randomUUID();
  const { error: sessionError } = await supabase.from('sessions').insert([
    { token, user_id: user.id, created_at: new Date().toISOString() }
  ]);

  if (sessionError) {
    console.error(sessionError);
    return res.status(500).json({ error: 'database error' });
  }

  const safeUser = { ...user };
  delete safeUser.password;
  return res.status(200).json({ token, user: safeUser });
}
