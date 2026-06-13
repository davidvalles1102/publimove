import { useState, type FormEvent, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError('Las contraseñas no coinciden')
      return
    }
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres')
      return
    }
    setError('')
    setLoading(true)
    try {
      await api.auth.registro(form.email, form.password, form.nombre)
      navigate('/login')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const inp = 'w-full bg-slate-900 border border-slate-600 rounded-lg px-3.5 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors'

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white font-bold text-lg mb-4">
            P
          </div>
          <h1 className="text-2xl font-bold text-white">PubliMove</h1>
          <p className="text-slate-400 text-sm mt-1">Crear cuenta de anunciante</p>
        </div>

        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-7">
          <h2 className="text-white font-semibold mb-5">Crear cuenta</h2>

          {error && (
            <div className="bg-red-900/30 border border-red-700/60 text-red-400 text-sm rounded-lg px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Nombre completo</label>
              <input name="nombre" value={form.nombre} onChange={onChange} required className={inp} placeholder="Tu nombre" />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Correo electrónico</label>
              <input type="email" name="email" value={form.email} onChange={onChange} required className={inp} placeholder="tu@empresa.com" />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Contraseña</label>
              <input type="password" name="password" value={form.password} onChange={onChange} required className={inp} placeholder="Mínimo 8 caracteres" />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Confirmar contraseña</label>
              <input type="password" name="confirm" value={form.confirm} onChange={onChange} required className={inp} placeholder="Repite la contraseña" />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg px-4 py-2.5 text-sm transition-colors"
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-sm mt-5">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
