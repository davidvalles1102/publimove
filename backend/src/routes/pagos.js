import express, { Router } from 'express';
import Stripe from 'stripe';
import { supabase } from '../services/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/pagos/checkout — crear sesión de pago para campaña
router.post('/checkout', requireAuth, requireRole('anunciante'), async (req, res) => {
  const { campana_id } = req.body;

  const { data: campana } = await supabase
    .from('campanas')
    .select('*, anunciantes(user_id)')
    .eq('id', campana_id)
    .single();

  if (!campana) return res.status(404).json({ error: 'Campaña no encontrada' });
  if (campana.anunciantes.user_id !== req.user.id) return res.status(403).json({ error: 'Acceso denegado' });

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: { name: `Campaña: ${campana.nombre}` },
        unit_amount: Math.round(campana.presupuesto_total * 100),
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.FRONTEND_URL}/campanas/${campana_id}?pago=exitoso`,
    cancel_url:  `${process.env.FRONTEND_URL}/campanas/${campana_id}?pago=cancelado`,
    metadata: { campana_id },
  });

  res.json({ url: session.url });
});

// POST /api/pagos/webhook — webhook de Stripe
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return res.status(400).send('Webhook inválido');
  }

  if (event.type === 'checkout.session.completed') {
    const { campana_id } = event.data.object.metadata;
    await supabase
      .from('campanas')
      .update({ estado: 'activa', stripe_payment_id: event.data.object.payment_intent })
      .eq('id', campana_id);
  }

  res.json({ received: true });
});

export default router;
