import { Router } from 'express';
import { supabase } from '../services/supabase.js';

const router = Router();

// POST /api/auth/registro
router.post('/registro', async (req, res) => {
  const { email, password, nombre, rol } = req.body;

  if (!['conductor', 'anunciante'].includes(rol)) {
    return res.status(400).json({ error: 'Rol inválido' });
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    user_metadata: { rol, nombre },
    email_confirm: true,
  });

  if (error) return res.status(400).json({ error: error.message });

  res.status(201).json({ user: data.user });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return res.status(401).json({ error: error.message });

  res.json({ session: data.session, user: data.user });
});

// POST /api/auth/logout
router.post('/logout', async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) await supabase.auth.admin.signOut(token);
  res.json({ ok: true });
});

export default router;
