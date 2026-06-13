import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import type { Campana, KmLog } from '../types'
import MapView from '../components/MapView'

const estadoBadge: Record<string, string> = {
  borrador: 'bg-slate-700 text-slate-300',
  activa: 'bg-emerald-900/60 text-emerald-400',
  pausada: 'bg-amber-900/60 text-amber-400',
  completada: 'bg-blue-900/60 text-blue-400',
  cancelada: 'bg-red-900/60 text-red-400',
}

export default function CampanaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [campana, setCampana] = useState<Campana | null>(null)
  const [logs, setLogs] = useState<KmLog[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    Promise.all([
      api.campanas.obtener(id),
      api.campanas.kmLogs(id).catch(() => [] as KmLog[]),
    ])
      .then(([c, k]) => { setCampana(c); setLogs(k) })
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [id])

  async function cambiarEstado(estado: string) {
    if (!id) return
    setActionLoading(true)
    try {
      const updated = await api.campanas.cambiarEstado(id, estado)
      setCampana(updated)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setActionLoading(false)
    }
  }

  async function iniciarPago() {
    if (!id) return
    setActionLoading(true)
    try {
      const { url } = await api.pagos.checkout(id)
      window.location.href = url
    } catch (e) {
      setError((e as Error).message)
      setActionLoading(false)
    }
  }

  if (loading) return <div className="p-8 text-slate-400 text-sm">Cargando...</div>
  if (!campana) return <div className="p-8 text-red-400 text-sm">{error || 'Campaña no encontrada'}</div>

  const pct = campana.km_objetivo > 0 ? Math.min(100, (Number(campana.km_recorridos) / campana.km_objetivo) * 100) : 0
  const gastoReal = Number(campana.km_recorridos) * Number(campana.precio_km)

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-7">
        <button
          onClick={() => navigate('/campanas')}
          className="text-slate-400 hover:text-white text-sm transition-colors"
        >
          ← Campañas
        </button>
        <span className="text-slate-600">/</span>
        <h1 className="text-xl font-bold text-white truncate">{campana.nombre}</h1>
        <span className={`shrink-0 px-2.5 py-0.5 rounded text-xs font-medium ${estadoBadge[campana.estado] ?? estadoBadge.borrador}`}>
          {campana.estado}
        </span>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700/60 text-red-400 text-sm rounded-lg px-4 py-3 mb-5">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-slate-400 text-xs mb-2">Progreso de KM</p>
          <div className="flex justify-between items-end mb-2">
            <p className="text-2xl font-bold text-white">{Number(campana.km_recorridos).toLocaleString()} km</p>
            <p className="text-slate-400 text-sm">de {Number(campana.km_objetivo).toLocaleString()} km</p>
          </div>
          <div className="h-2 bg-slate-700 rounded-full">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-slate-500 text-xs mt-1">{pct.toFixed(1)}% completado</p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Tipo wrap</span>
            <span className="text-white capitalize">{campana.tipo_wrap}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Precio/km</span>
            <span className="text-white">${Number(campana.precio_km).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Presupuesto</span>
            <span className="text-white">${Number(campana.presupuesto_total).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm pt-2 border-t border-slate-700">
            <span className="text-slate-400">Gasto actual</span>
            <span className="text-emerald-400 font-semibold">${gastoReal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 mb-6">
        <p className="text-slate-300 font-medium text-sm mb-4">
          Mapa de recorridos
          {logs.length > 0 && (
            <span className="text-slate-500 font-normal ml-1.5">({logs.length} registros)</span>
          )}
        </p>
        <MapView logs={logs} />
        {logs.length === 0 && (
          <p className="text-center text-slate-500 text-xs mt-3">Sin datos GPS todavía</p>
        )}
      </div>

      <div className="flex gap-3">
        {campana.estado === 'borrador' && (
          <button
            onClick={iniciarPago}
            disabled={actionLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            {actionLoading ? 'Procesando...' : 'Pagar y activar campaña'}
          </button>
        )}
        {campana.estado === 'activa' && (
          <button
            onClick={() => cambiarEstado('pausada')}
            disabled={actionLoading}
            className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            Pausar campaña
          </button>
        )}
        {campana.estado === 'pausada' && (
          <button
            onClick={() => cambiarEstado('activa')}
            disabled={actionLoading}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            Reactivar campaña
          </button>
        )}
        {['borrador', 'activa', 'pausada'].includes(campana.estado) && (
          <button
            onClick={() => {
              if (window.confirm('¿Cancelar esta campaña? Esta acción no se puede deshacer.')) {
                cambiarEstado('cancelada')
              }
            }}
            disabled={actionLoading}
            className="bg-slate-700 hover:bg-red-900/50 disabled:opacity-50 text-slate-300 hover:text-red-400 text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            Cancelar campaña
          </button>
        )}
      </div>
    </div>
  )
}
