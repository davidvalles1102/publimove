export type TipoWrap = 'parcial' | 'medio' | 'completo'
export type EstadoCampana = 'borrador' | 'activa' | 'pausada' | 'completada' | 'cancelada'

export interface Campana {
  id: string
  anunciante_id: string
  nombre: string
  descripcion?: string
  tipo_wrap: TipoWrap
  precio_km: number
  presupuesto_total: number
  km_objetivo: number
  km_recorridos: number
  conductores_meta: number
  logo_url?: string
  estado: EstadoCampana
  fecha_inicio?: string
  fecha_fin?: string
  stripe_payment_id?: string
  created_at: string
  campana_conductores?: { count: number }[]
}

export interface KmLog {
  id: string
  campana_id: string
  conductor_id: string
  lat_inicio: number
  lng_inicio: number
  lat_fin: number
  lng_fin: number
  km_recorridos: number
  ganancia: number
  registrado_en: string
}

export interface PagoAnunciante {
  id: string
  anunciante_id: string
  campana_id: string
  campanas?: { nombre: string }
  monto: number
  stripe_payment_id?: string
  estado: 'pendiente' | 'pagado' | 'fallido' | 'reembolsado'
  created_at: string
}

export interface AuthUser {
  id: string
  email: string
  nombre: string
  rol: string
}
