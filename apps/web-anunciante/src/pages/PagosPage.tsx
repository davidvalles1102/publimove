import { useEffect, useState } from 'react'
import { api } from '../services/api'
import type { PagoAnunciante } from '../types'

const estadoBadge: Record<string, string> = {
  pendiente: 'bg-amber-900/50 text-amber-400',
  pagado: 'bg-emerald-900/50 text-emerald-400',
  fallido: 'bg-red-900/50 text-red-400',
  reembolsado: 'bg-slate-700 text-slate-400',
}

export default function PagosPage() {
  const [pagos, setPagos] = useState<PagoAnunciante[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.pagos.listar()
      .then(setPagos)
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8">
      <div className="mb-7">
        <h1 className="text-xl font-bold text-white">Pagos</h1>
        <p className="text-slate-400 text-sm mt-0.5">Historial de transacciones</p>
      </div>

      {loading && <p className="text-slate-400 text-sm">Cargando...</p>}
      {error && <p className="text-red-400 text-sm">{error}</p>}

      {!loading && pagos.length === 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-10 text-center">
          <p className="text-slate-400 text-sm">Sin pagos registrados todavía</p>
          <p className="text-slate-500 text-xs mt-2">Los pagos aparecerán aquí una vez actives una campaña</p>
        </div>
      )}

      {pagos.length > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-slate-400 text-xs font-medium px-5 py-3">Campaña</th>
                <th className="text-left text-slate-400 text-xs font-medium px-5 py-3">Monto</th>
                <th className="text-left text-slate-400 text-xs font-medium px-5 py-3">Estado</th>
                <th className="text-left text-slate-400 text-xs font-medium px-5 py-3">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {pagos.map(p => (
                <tr key={p.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-5 py-3.5 text-sm text-white">
                    {p.campanas?.nombre ?? p.campana_id?.slice(0, 8) + '...'}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-emerald-400 font-semibold">
                    ${Number(p.monto).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${estadoBadge[p.estado] ?? ''}`}>
                      {p.estado}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-slate-400">
                    {new Date(p.created_at).toLocaleDateString('es-SV')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
