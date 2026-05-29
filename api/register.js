import crypto from 'crypto';
import { supabase } from './supabaseClient.js';

const hashPassword = (password) => crypto.createHash('sha256').update(password).digest('hex');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const body = req.body || {};
  const { role } = body;

  if (!role) return res.status(400).json({ error: 'role required' });

  const createSession = async (userId) => {
    const token = crypto.randomUUID();
    const { error: sessionError } = await supabase.from('sessions').insert([
      { token, user_id: userId, created_at: new Date().toISOString() }
    ]);
    if (sessionError) {
      console.error(sessionError);
      return null;
    }
    return token;
  };

  if (role === 'student') {
    const { matricule, nom, postNom, password } = body;
    if (!matricule || !nom || !postNom || !password) {
      return res.status(400).json({ error: 'missing fields' });
    }

    const { data: existing, error: existingError } = await supabase
      .from('users')
      .select('id')
      .eq('matricule', matricule)
      .limit(1);

    if (existingError) {
      console.error(existingError);
      return res.status(500).json({ error: 'database error' });
    }

    if (existing.length > 0) {
      return res.status(409).json({ error: 'matricule exists' });
    }

    const { data, error } = await supabase.from('users').insert([
      {
        role,
        matricule,
        nom,
        post_nom: postNom,
        password: hashPassword(password),
        promotion: body.promotion || '',
        cours: body.cours || ''
      }
    ]).select('*').single();

    if (error) {
      console.error(error);
      return res.status(500).json({ error: 'database error' });
    }

    const token = await createSession(data.id);
    if (!token) {
      return res.status(500).json({ error: 'session error' });
    }

    const safeUser = { ...data, postNom: data.post_nom };
    delete safeUser.password;
    delete safeUser.post_nom;
    return res.status(201).json({ token, user: safeUser });
  }

  if (role === 'professor') {
    const { username, email, password } = body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'missing fields' });
    }

    const { data: existing, error: existingError } = await supabase
      .from('users')
      .select('id')
      .or(`username.eq.${username},email.eq.${email}`)
      .limit(1);

    if (existingError) {
      console.error(existingError);
      return res.status(500).json({ error: 'database error' });
    }

    if (existing.length > 0) {
      return res.status(409).json({ error: 'username or email exists' });
    }

    const { data, error } = await supabase.from('users').insert([
      {
        role,
        username,
        email,
        password: hashPassword(password),
        promotion: body.promotion || '',
        cours: body.cours || ''
      }
    ]).select('*').single();

    if (error) {
      console.error(error);
      return res.status(500).json({ error: 'database error' });
    }

    const token = await createSession(data.id);
    if (!token) {
      return res.status(500).json({ error: 'session error' });
    }

    const safeUser = { ...data };
    delete safeUser.password;
    return res.status(201).json({ token, user: safeUser });
  }

  return res.status(400).json({ error: 'unsupported role' });
}
