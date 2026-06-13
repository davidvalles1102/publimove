import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import CampaignCard from '../components/CampaignCard'
import type { Campana, EstadoCampana } from '../types'

const FILTROS: { value: EstadoCampana | 'todas'; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'activa', label: 'Activas' },
  { value: 'borrador', label: 'Borradores' },
  { value: 'pausada', label: 'Pausadas' },
  { value: 'completada', label: 'Completadas' },
  { value: 'cancelada', label: 'Canceladas' },
]

export default function CampanasPage() {
  const [campanas, setCampanas] = useState<Campana[]>([])
  const [filtro, setFiltro] = useState<EstadoCampana | 'todas'>('todas')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.campanas.listar()
      .then(setCampanas)
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [])

  const lista = filtro === 'todas' ? campanas : campanas.filter(c => c.estado === filtro)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-xl font-bold text-white">Campañas</h1>
          <p className="text-slate-400 text-sm mt-0.5">{campanas.length} en total</p>
        </div>
        <Link
          to="/campanas/nueva"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + Nueva campaña
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {FILTROS.map(f => (
          <button
            key={f.value}
            onClick={() => setFiltro(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filtro === f.value
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-slate-400 text-sm">Cargando campañas...</p>}
      {error && <p className="text-red-400 text-sm">{error}</p>}

      {!loading && lista.length === 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-12 text-center">
          <p className="text-slate-400 text-sm">No hay campañas con este filtro</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {lista.map(c => (
          <CampaignCard key={c.id} c={c} />
        ))}
      </div>
    </div>
  )
}
