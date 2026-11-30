import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { Spinner } from './components/ui'
import { useAuth } from './contexts/AuthContext'
import { DataProvider } from './contexts/DataContext'
import { Login } from './pages/Login'

const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const Ledger = lazy(() => import('./pages/Ledger').then((module) => ({ default: module.Ledger })))
const Report = lazy(() => import('./pages/Report').then((module) => ({ default: module.Report })))
const Settings = lazy(() => import('./pages/Settings').then((module) => ({ default: module.Settings })))

function ProtectedApp() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen bg-canvas"><Spinner label="Verificando acesso seguro..." /></div>
  if (!user) return <Navigate to="/login" replace />
  return <DataProvider><AppShell><Suspense fallback={<Spinner label="Abrindo página..." />}><Routes><Route path="/" element={<Dashboard />} /><Route path="/livro-caixa" element={<Ledger />} /><Route path="/relatorio" element={<Report />} /><Route path="/configuracoes" element={<Settings />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></Suspense></AppShell></DataProvider>
}

export default function App() { return <Routes><Route path="/login" element={<Login />} /><Route path="/*" element={<ProtectedApp />} /></Routes> }
