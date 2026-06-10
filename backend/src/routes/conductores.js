import { Router } from 'express';
import { supabase } from '../services/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/conductores/perfil
router.get('/perfil', requireAuth, requireRole('conductor'), async (req, res) => {
  const { data, error } = await supabase
    .from('conductores')
    .select('*')
    .eq('user_id', req.user.id)
    .single();

  if (error) return res.status(404).json({ error: 'Perfil no encontrado' });
  res.json(data);
});

// POST /api/conductores/perfil
router.post('/perfil', requireAuth, requireRole('conductor'), async (req, res) => {
  const { nombre, telefono, dui, vehiculo_marca, vehiculo_modelo, vehiculo_anio, vehiculo_placa, cuenta_bancaria, banco } = req.body;

  const { data, error } = await supabase
    .from('conductores')
    .upsert({ user_id: req.user.id, nombre, telefono, dui, vehiculo_marca, vehiculo_modelo, vehiculo_anio, vehiculo_placa, cuenta_bancaria, banco })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// GET /api/conductores/campanas-activas
router.get('/campanas-activas', requireAuth, requireRole('conductor'), async (req, res) => {
  const { data: conductor } = await supabase
    .from('conductores')
    .select('id')
    .eq('user_id', req.user.id)
    .single();

  if (!conductor) return res.status(404).json({ error: 'Perfil de conductor no encontrado' });

  const { data, error } = await supabase
    .from('campana_conductores')
    .select('*, campanas(*)')
    .eq('conductor_id', conductor.id)
    .in('estado', ['asignado', 'activo']);

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// GET /api/conductores/ganancias
router.get('/ganancias', requireAuth, requireRole('conductor'), async (req, res) => {
  const { data: conductor } = await supabase
    .from('conductores')
    .select('id')
    .eq('user_id', req.user.id)
    .single();

  const { data, error } = await supabase
    .from('km_logs')
    .select('km_recorridos, ganancia, registrado_en')
    .eq('conductor_id', conductor.id)
    .order('registrado_en', { ascending: false })
    .limit(100);

  if (error) return res.status(400).json({ error: error.message });

  const total_km = data.reduce((acc, r) => acc + Number(r.km_recorridos), 0);
  const total_ganancia = data.reduce((acc, r) => acc + Number(r.ganancia), 0);

  res.json({ registros: data, total_km, total_ganancia });
});

export default router;
