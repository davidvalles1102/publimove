import { Router } from 'express';
import { supabase } from '../services/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

const PRECIO_KM = {
  parcial:   0.07,
  medio:     0.09,
  completo:  0.12,
};

// GET /api/campanas — listar campañas del anunciante
router.get('/', requireAuth, requireRole('anunciante'), async (req, res) => {
  const { data: anunciante } = await supabase
    .from('anunciantes')
    .select('id')
    .eq('user_id', req.user.id)
    .single();

  const { data, error } = await supabase
    .from('campanas')
    .select('*, campana_conductores(count)')
    .eq('anunciante_id', anunciante.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// POST /api/campanas — crear campaña
router.post('/', requireAuth, requireRole('anunciante'), async (req, res) => {
  const { nombre, descripcion, tipo_wrap, km_objetivo, conductores_meta, logo_url, fecha_inicio, fecha_fin } = req.body;

  const { data: anunciante } = await supabase
    .from('anunciantes')
    .select('id')
    .eq('user_id', req.user.id)
    .single();

  if (!anunciante) return res.status(404).json({ error: 'Perfil de anunciante no encontrado' });

  const precio_km = PRECIO_KM[tipo_wrap];
  if (!precio_km) return res.status(400).json({ error: 'Tipo de wrap inválido' });

  const presupuesto_total = km_objetivo * precio_km * (conductores_meta || 1);

  const { data, error } = await supabase
    .from('campanas')
    .insert({
      anunciante_id: anunciante.id,
      nombre, descripcion, tipo_wrap, precio_km,
      km_objetivo, conductores_meta, logo_url,
      fecha_inicio, fecha_fin, presupuesto_total,
    })
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
});

// PATCH /api/campanas/:id/estado
router.patch('/:id/estado', requireAuth, requireRole('anunciante', 'admin'), async (req, res) => {
  const { estado } = req.body;
  const estados_validos = ['activa', 'pausada', 'cancelada'];

  if (!estados_validos.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  const { data, error } = await supabase
    .from('campanas')
    .update({ estado })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

export default router;
