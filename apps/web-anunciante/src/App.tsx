import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import CampanasPage from './pages/CampanasPage'
import NuevaCampanaPage from './pages/NuevaCampanaPage'
import CampanaDetailPage from './pages/CampanaDetailPage'
import PagosPage from './pages/PagosPage'
import type { JSX } from 'react'

function Guard({ element, pub }: { element: JSX.Element; pub?: boolean }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex h-screen items-center justify-center text-slate-400 text-sm">Cargando...</div>
  if (pub) return !user ? element : <Navigate to="/dashboard" replace />
  return user ? element : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Guard element={<LoginPage />} pub />} />
          <Route path="/registro" element={<Guard element={<RegisterPage />} pub />} />
          <Route element={<Guard element={<Layout />} />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/campanas" element={<CampanasPage />} />
            <Route path="/campanas/nueva" element={<NuevaCampanaPage />} />
            <Route path="/campanas/:id" element={<CampanaDetailPage />} />
            <Route path="/pagos" element={<PagosPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
