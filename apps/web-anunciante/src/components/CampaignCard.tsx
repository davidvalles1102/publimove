import { Link } from 'react-router-dom'
import type { Campana } from '../types'

const estadoBadge: Record<string, string> = {
  borrador: 'bg-slate-700 text-slate-300',
  activa: 'bg-emerald-900/60 text-emerald-400',
  pausada: 'bg-amber-900/60 text-amber-400',
  completada: 'bg-blue-900/60 text-blue-400',
  cancelada: 'bg-red-900/60 text-red-400',
}

const wrapLabel: Record<string, string> = {
  parcial: 'Parcial · $0.07/km',
  medio: 'Medio · $0.09/km',
  completo: 'Completo · $0.12/km',
}

export default function CampaignCard({ c }: { c: Campana }) {
  const pct = c.km_objetivo > 0 ? Math.min(100, (c.km_recorridos / c.km_objetivo) * 100) : 0

  return (
    <Link
      to={`/campanas/${c.id}`}
      className="block bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-blue-500/60 transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0">
          <p className="text-white font-medium text-sm truncate">{c.nombre}</p>
          <p className="text-slate-400 text-xs mt-0.5">{wrapLabel[c.tipo_wrap]}</p>
        </div>
        <span
          className={`ml-2 shrink-0 px-2 py-0.5 rounded text-xs font-medium ${estadoBadge[c.estado] ?? estadoBadge.borrador}`}
        >
          {c.estado}
        </span>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>{Number(c.km_recorridos).toLocaleString()} km</span>
          <span>{Number(c.km_objetivo).toLocaleString()} km objetivo</span>
        </div>
        <div className="h-1 bg-slate-700 rounded-full">
          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-400">{c.campana_conductores?.[0]?.count ?? 0} conductores</span>
        <span className="text-emerald-400 font-semibold">${Number(c.presupuesto_total).toLocaleString()}</span>
      </div>
    </Link>
  )
}
