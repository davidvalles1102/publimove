import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return res.status(401).json({ error: 'Token inválido' });

  req.user = user;
  next();
}

export function requireRole(...roles) {
  return async (req, res, next) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('rol')
      .eq('id', req.user.id)
      .single();

    if (!profile || !roles.includes(profile.rol)) {
      return res.status(403).json({ error: 'Acceso denegado' });
    }
    req.perfil = profile;
    next();
  };
}
