import { useState, type FormEvent, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'

const PRECIO: Record<string, number> = { parcial: 0.07, medio: 0.09, completo: 0.12 }

const WRAP_OPTS = [
  { value: 'parcial', label: 'Parcial', desc: 'Sticker lateral pequeño', precio: '$0.07/km' },
  { value: 'medio', label: 'Medio', desc: 'Sticker lateral completo', precio: '$0.09/km' },
  { value: 'completo', label: 'Completo', desc: 'Vinilado full del vehículo', precio: '$0.12/km' },
]

export default function NuevaCampanaPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    nombre: '', descripcion: '', tipo_wrap: 'parcial',
    km_objetivo: 1000, conductores_meta: 1,
    fecha_inicio: '', fecha_fin: '', logo_url: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function onChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setForm(p => ({
      ...p,
      [name]: name === 'km_objetivo' || name === 'conductores_meta' ? Number(value) : value,
    }))
  }

  const presupuesto = form.km_objetivo * PRECIO[form.tipo_wrap] * form.conductores_meta

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.campanas.crear(form)
      navigate('/campanas')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const inp = 'w-full bg-slate-900 border border-slate-600 rounded-lg px-3.5 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors'

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-7">
        <h1 className="text-xl font-bold text-white">Nueva campaña</h1>
        <p className="text-slate-400 text-sm mt-0.5">Configura tu campaña publicitaria</p>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700/60 text-red-400 text-sm rounded-lg px-4 py-3 mb-5">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-slate-300 font-medium text-sm mb-4">Información básica</p>
          <div className="space-y-4">
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Nombre de campaña</label>
              <input name="nombre" value={form.nombre} onChange={onChange} required className={inp} placeholder="Ej: Promoción verano 2025" />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Descripción</label>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={onChange}
                rows={2}
                className={`${inp} resize-none`}
                placeholder="Describe tu campaña brevemente"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">URL del logo</label>
              <input name="logo_url" value={form.logo_url} onChange={onChange} className={inp} placeholder="https://empresa.com/logo.png" />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-slate-300 font-medium text-sm mb-4">Tipo de publicidad</p>
          <div className="grid grid-cols-3 gap-3">
            {WRAP_OPTS.map(w => (
              <button
                key={w.value}
                type="button"
                onClick={() => setForm(p => ({ ...p, tipo_wrap: w.value }))}
                className={`p-4 rounded-lg border text-left transition-all ${
                  form.tipo_wrap === w.value
                    ? 'border-blue-500 bg-blue-600/10'
                    : 'border-slate-600 hover:border-slate-500'
                }`}
              >
                <p className="text-white text-sm font-medium">{w.label}</p>
                <p className="text-slate-400 text-xs mt-1">{w.desc}</p>
                <p className="text-blue-400 text-xs font-medium mt-2">{w.precio}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <p className="text-slate-300 font-medium text-sm mb-4">Objetivos</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">KM objetivo total</label>
              <input type="number" name="km_objetivo" value={form.km_objetivo} onChange={onChange} min={100} step={100} required className={inp} />
              <p className="text-slate-500 text-xs mt-1">KM que deseas cubrir en total</p>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Número de conductores</label>
              <input type="number" name="conductores_meta" value={form.conductores_meta} onChange={onChange} min={1} max={50} required className={inp} />
              <p className="text-slate-500 text-xs mt-1">Conductores simultáneos</p>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Fecha inicio</label>
              <input type="date" name="fecha_inicio" value={form.fecha_inicio} onChange={onChange} className={inp} />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Fecha fin</label>
              <input type="date" name="fecha_fin" value={form.fecha_fin} onChange={onChange} className={inp} />
            </div>
          </div>
        </div>

        <div className="bg-blue-600/10 border border-blue-600/30 rounded-xl p-5">
          <p className="text-slate-300 font-medium text-sm mb-2">Presupuesto estimado</p>
          <p className="text-slate-400 text-xs mb-3">
            {form.km_objetivo.toLocaleString()} km × ${PRECIO[form.tipo_wrap].toFixed(2)}/km × {form.conductores_meta} conductor(es)
          </p>
          <p className="text-3xl font-bold text-blue-400">
            ${presupuesto.toLocaleString('es-SV', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate('/campanas')}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            {loading ? 'Creando...' : 'Crear campaña'}
          </button>
        </div>
      </form>
    </div>
  )
}
