-- ============================================================
-- App Publicidad Vehicular — Schema de base de datos
-- Ejecutar en: Supabase SQL Editor
-- ============================================================

-- Extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- PROFILES (extiende auth.users de Supabase)
-- ------------------------------------------------------------
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  rol         TEXT NOT NULL CHECK (rol IN ('conductor', 'anunciante', 'admin')),
  nombre      TEXT,
  telefono    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger: crear perfil automáticamente al registrar usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, rol)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'rol', 'conductor'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------
-- CONDUCTORES
-- ------------------------------------------------------------
CREATE TABLE public.conductores (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  nombre           TEXT NOT NULL,
  telefono         TEXT,
  dui              TEXT,
  vehiculo_marca   TEXT,
  vehiculo_modelo  TEXT,
  vehiculo_anio    INT,
  vehiculo_placa   TEXT,
  foto_url         TEXT,
  cuenta_bancaria  TEXT,
  banco            TEXT,
  estado           TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'activo', 'suspendido')),
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------
-- ANUNCIANTES
-- ------------------------------------------------------------
CREATE TABLE public.anunciantes (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  nombre_empresa   TEXT NOT NULL,
  contacto_nombre  TEXT,
  telefono         TEXT,
  nit              TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------
-- CAMPAÑAS
-- ------------------------------------------------------------
CREATE TABLE public.campanas (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  anunciante_id     UUID NOT NULL REFERENCES public.anunciantes(id) ON DELETE CASCADE,
  nombre            TEXT NOT NULL,
  descripcion       TEXT,
  tipo_wrap         TEXT NOT NULL CHECK (tipo_wrap IN ('parcial', 'medio', 'completo')),
  precio_km         NUMERIC(6,4) NOT NULL,  -- 0.07 / 0.09 / 0.12
  presupuesto_total NUMERIC(10,2) NOT NULL,
  km_objetivo       INT NOT NULL,
  km_recorridos     INT NOT NULL DEFAULT 0,
  conductores_meta  INT NOT NULL DEFAULT 1,
  logo_url          TEXT,
  estado            TEXT NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador', 'activa', 'pausada', 'completada', 'cancelada')),
  fecha_inicio      DATE,
  fecha_fin         DATE,
  stripe_payment_id TEXT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------
-- CAMPANA_CONDUCTORES (asignación many-to-many)
-- ------------------------------------------------------------
CREATE TABLE public.campana_conductores (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campana_id   UUID NOT NULL REFERENCES public.campanas(id) ON DELETE CASCADE,
  conductor_id UUID NOT NULL REFERENCES public.conductores(id) ON DELETE CASCADE,
  estado       TEXT NOT NULL DEFAULT 'asignado' CHECK (estado IN ('asignado', 'activo', 'completado', 'retirado')),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (campana_id, conductor_id)
);

-- ------------------------------------------------------------
-- KM_LOGS (registros de tracking GPS)
-- ------------------------------------------------------------
CREATE TABLE public.km_logs (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campana_conductor_id  UUID NOT NULL REFERENCES public.campana_conductores(id),
  conductor_id          UUID NOT NULL REFERENCES public.conductores(id),
  campana_id            UUID NOT NULL REFERENCES public.campanas(id),
  lat_inicio            NUMERIC(10,7),
  lng_inicio            NUMERIC(10,7),
  lat_fin               NUMERIC(10,7),
  lng_fin               NUMERIC(10,7),
  km_recorridos         NUMERIC(8,3) NOT NULL,
  ganancia              NUMERIC(8,2) NOT NULL,
  registrado_en         TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para consultas frecuentes
CREATE INDEX idx_km_logs_conductor ON public.km_logs(conductor_id);
CREATE INDEX idx_km_logs_campana   ON public.km_logs(campana_id);
CREATE INDEX idx_km_logs_fecha     ON public.km_logs(registrado_en);

-- ------------------------------------------------------------
-- PAGOS_CONDUCTORES (liquidaciones quincenales/mensuales)
-- ------------------------------------------------------------
CREATE TABLE public.pagos_conductores (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conductor_id    UUID NOT NULL REFERENCES public.conductores(id),
  monto           NUMERIC(10,2) NOT NULL,
  km_periodo      NUMERIC(10,3),
  estado          TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'procesado', 'fallido')),
  periodo_inicio  DATE NOT NULL,
  periodo_fin     DATE NOT NULL,
  referencia      TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------
-- PAGOS_ANUNCIANTES (cobros a clientes vía Stripe)
-- ------------------------------------------------------------
CREATE TABLE public.pagos_anunciantes (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  anunciante_id       UUID NOT NULL REFERENCES public.anunciantes(id),
  campana_id          UUID REFERENCES public.campanas(id),
  monto               NUMERIC(10,2) NOT NULL,
  stripe_payment_id   TEXT,
  stripe_invoice_id   TEXT,
  estado              TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagado', 'fallido', 'reembolsado')),
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------
ALTER TABLE public.profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conductores         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anunciantes         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campanas            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campana_conductores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.km_logs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos_conductores   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos_anunciantes   ENABLE ROW LEVEL SECURITY;

-- Conductor: ver y editar solo su propio perfil
CREATE POLICY "conductor_own_profile" ON public.conductores
  FOR ALL USING (user_id = auth.uid());

-- Anunciante: ver y editar solo su propio perfil
CREATE POLICY "anunciante_own_profile" ON public.anunciantes
  FOR ALL USING (user_id = auth.uid());

-- Conductor: ver solo sus km_logs
CREATE POLICY "conductor_own_km" ON public.km_logs
  FOR ALL USING (conductor_id = (SELECT id FROM public.conductores WHERE user_id = auth.uid()));

-- Anunciante: ver solo sus campañas
CREATE POLICY "anunciante_own_campanas" ON public.campanas
  FOR ALL USING (anunciante_id = (SELECT id FROM public.anunciantes WHERE user_id = auth.uid()));

-- Admin: acceso total (se gestiona con service_role key en backend)
