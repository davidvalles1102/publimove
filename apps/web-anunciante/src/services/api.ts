import type { Campana, KmLog, PagoAnunciante } from '../types'

const BASE = import.meta.env.VITE_API_URL as string

function getToken() {
  return localStorage.getItem('access_token')
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const t = getToken()
  if (t) headers['Authorization'] = `Bearer ${t}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Error de servidor')
  return data as T
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      req<{
        session: { access_token: string; refresh_token: string }
        user: { id: string; email: string; user_metadata: { rol: string; nombre: string } }
      }>('POST', '/api/auth/login', { email, password }),

    registro: (email: string, password: string, nombre: string) =>
      req<unknown>('POST', '/api/auth/registro', { email, password, nombre, rol: 'anunciante' }),

    logout: () => req<{ ok: boolean }>('POST', '/api/auth/logout'),
  },

  campanas: {
    listar: () => req<Campana[]>('GET', '/api/campanas'),
    obtener: (id: string) => req<Campana>('GET', `/api/campanas/${id}`),
    crear: (data: Partial<Campana>) => req<Campana>('POST', '/api/campanas', data),
    cambiarEstado: (id: string, estado: string) =>
      req<Campana>('PATCH', `/api/campanas/${id}/estado`, { estado }),
    kmLogs: (id: string) => req<KmLog[]>('GET', `/api/campanas/${id}/km-logs`),
  },

  pagos: {
    listar: () => req<PagoAnunciante[]>('GET', '/api/pagos'),
    checkout: (campana_id: string) =>
      req<{ url: string }>('POST', '/api/pagos/checkout', { campana_id }),
  },
}
