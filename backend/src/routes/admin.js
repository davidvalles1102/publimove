import { Router } from 'express';
import { supabase } from '../services/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/admin/conductores — listar todos los conductores
router.get('/conductores', requireAuth, requireRole('admin'), async (req, res) => {
  const { data, error } = await supabase
    .from('conductores')
    .select('*, profiles(rol)')
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// PATCH /api/admin/conductores/:id/estado
router.patch('/conductores/:id/estado', requireAuth, requireRole('admin'), async (req, res) => {
  const { estado } = req.body;
  const estados_validos = ['activo', 'suspendido', 'pendiente'];

  if (!estados_validos.includes(estado)) return res.status(400).json({ error: 'Estado inválido' });

  const { data, error } = await supabase
    .from('conductores')
    .update({ estado })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// GET /api/admin/campanas — todas las campañas
router.get('/campanas', requireAuth, requireRole('admin'), async (req, res) => {
  const { data, error } = await supabase
    .from('campanas')
    .select('*, anunciantes(nombre_empresa)')
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// POST /api/admin/campanas/:id/asignar-conductor
router.post('/campanas/:id/asignar-conductor', requireAuth, requireRole('admin'), async (req, res) => {
  const { conductor_id } = req.body;

  const { data, error } = await supabase
    .from('campana_conductores')
    .insert({ campana_id: req.params.id, conductor_id })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

// GET /api/admin/dashboard
router.get('/dashboard', requireAuth, requireRole('admin'), async (req, res) => {
  const [campanas, conductores, km_logs] = await Promise.all([
    supabase.from('campanas').select('estado', { count: 'exact' }),
    supabase.from('conductores').select('estado', { count: 'exact' }),
    supabase.from('km_logs').select('km_recorridos, ganancia'),
  ]);

  const total_km = km_logs.data?.reduce((acc, r) => acc + Number(r.km_recorridos), 0) ?? 0;
  const total_pagado = km_logs.data?.reduce((acc, r) => acc + Number(r.ganancia), 0) ?? 0;

  res.json({
    campanas: campanas.count,
    conductores: conductores.count,
    total_km,
    total_pagado,
  });
});

export default router;
