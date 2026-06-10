import { Router } from 'express';
import { supabase } from '../services/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// POST /api/km/registrar
// Body: { campana_id, lat_inicio, lng_inicio, lat_fin, lng_fin, km_recorridos }
router.post('/registrar', requireAuth, requireRole('conductor'), async (req, res) => {
  const { campana_id, lat_inicio, lng_inicio, lat_fin, lng_fin, km_recorridos } = req.body;

  if (km_recorridos <= 0) return res.status(400).json({ error: 'km_recorridos debe ser mayor a 0' });

  const { data: conductor } = await supabase
    .from('conductores')
    .select('id')
    .eq('user_id', req.user.id)
    .single();

  if (!conductor) return res.status(404).json({ error: 'Perfil de conductor no encontrado' });

  // Verificar asignación activa
  const { data: asignacion } = await supabase
    .from('campana_conductores')
    .select('id, campanas(precio_km, estado, km_objetivo, km_recorridos)')
    .eq('campana_id', campana_id)
    .eq('conductor_id', conductor.id)
    .in('estado', ['asignado', 'activo'])
    .single();

  if (!asignacion) return res.status(403).json({ error: 'No tienes una asignación activa para esta campaña' });

  const campana = asignacion.campanas;
  if (campana.estado !== 'activa') return res.status(400).json({ error: 'La campaña no está activa' });

  const ganancia = Number((km_recorridos * campana.precio_km).toFixed(2));

  // Registrar km
  const { data: log, error } = await supabase
    .from('km_logs')
    .insert({
      campana_conductor_id: asignacion.id,
      conductor_id: conductor.id,
      campana_id,
      lat_inicio, lng_inicio, lat_fin, lng_fin,
      km_recorridos, ganancia,
    })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });

  // Actualizar km_recorridos en campaña
  await supabase
    .from('campanas')
    .update({ km_recorridos: campana.km_recorridos + km_recorridos })
    .eq('id', campana_id);

  // Activar asignación si estaba en 'asignado'
  if (asignacion.campanas && asignacion.estado !== 'activo') {
    await supabase
      .from('campana_conductores')
      .update({ estado: 'activo' })
      .eq('id', asignacion.id);
  }

  res.status(201).json({ log, ganancia });
});

// GET /api/km/hoy
router.get('/hoy', requireAuth, requireRole('conductor'), async (req, res) => {
  const { data: conductor } = await supabase
    .from('conductores')
    .select('id')
    .eq('user_id', req.user.id)
    .single();

  const hoy = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('km_logs')
    .select('km_recorridos, ganancia, registrado_en, campanas(nombre)')
    .eq('conductor_id', conductor.id)
    .gte('registrado_en', `${hoy}T00:00:00`)
    .lte('registrado_en', `${hoy}T23:59:59`);

  if (error) return res.status(400).json({ error: error.message });

  const km_hoy = data.reduce((acc, r) => acc + Number(r.km_recorridos), 0);
  const ganancia_hoy = data.reduce((acc, r) => acc + Number(r.ganancia), 0);

  res.json({ registros: data, km_hoy, ganancia_hoy });
});

export default router;
