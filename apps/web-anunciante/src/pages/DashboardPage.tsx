import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import StatCard from '../components/StatCard'
import CampaignCard from '../components/CampaignCard'
import type { Campana } from '../types'

export default function DashboardPage() {
  const { user } = useAuth()
  const [campanas, setCampanas] = useState<Campana[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.campanas.listar()
      .then(setCampanas)
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [])

  const activas = campanas.filter(c => c.estado === 'activa').length
  const totalKm = campanas.reduce((s, c) => s + Number(c.km_recorridos), 0)
  const gastoKm = campanas.reduce((s, c) => s + Number(c.km_recorridos) * Number(c.precio_km), 0)
  const presupuestoTotal = campanas.reduce((s, c) => s + Number(c.presupuesto_total), 0)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">Bienvenido, {user?.nombre}</p>
        </div>
        <Link
          to="/campanas/nueva"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + Nueva campaña
        </Link>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Campañas activas" value={activas} accent="blue" />
        <StatCard label="KM recorridos" value={`${totalKm.toLocaleString()} km`} accent="green" />
        <StatCard label="Gasto acumulado" value={`$${gastoKm.toFixed(2)}`} sub="por km recorridos" accent="amber" />
        <StatCard label="Presupuesto total" value={`$${presupuestoTotal.toLocaleString()}`} />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Campañas recientes</h2>
          <Link to="/campanas" className="text-blue-400 text-sm hover:text-blue-300">
            Ver todas
          </Link>
        </div>

        {loading && <p className="text-slate-400 text-sm">Cargando...</p>}
        {error && <p className="text-red-400 text-sm">{error}</p>}

        {!loading && campanas.length === 0 && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-10 text-center">
            <p className="text-slate-400 text-sm mb-4">No tienes campañas todavía</p>
            <Link
              to="/campanas/nueva"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Crear primera campaña
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {campanas.slice(0, 6).map(c => (
            <CampaignCard key={c.id} c={c} />
          ))}
        </div>
      </div>
    </div>
  )
}
