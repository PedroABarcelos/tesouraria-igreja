import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { Button, Spinner } from './components/ui'
import { useAuth } from './contexts/AuthContext'
import { DataProvider } from './contexts/DataContext'
import type { FinancialRole } from './lib/access'
import { supabase } from './lib/supabase'
import { Login } from './pages/Login'

const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const Ledger = lazy(() => import('./pages/Ledger').then((module) => ({ default: module.Ledger })))
const Report = lazy(() => import('./pages/Report').then((module) => ({ default: module.Report })))
const Settings = lazy(() => import('./pages/Settings').then((module) => ({ default: module.Settings })))

function ProtectedApp() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen bg-canvas"><Spinner label="Verificando acesso seguro..." /></div>
  if (!user) return <Navigate to="/login" replace />
  return <FinancialWorkspace key={user.id} userId={user.id} />
}

function FinancialWorkspace({ userId }: { userId: string }) {
  const { signOut } = useAuth()
  const [access, setAccess] = useState<FinancialRole | 'loading' | 'unassigned' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const { data, error } = await supabase.from('perfis_financeiros').select('perfil').eq('usuario_id', userId).maybeSingle()
        if (!active) return
        const role = data?.perfil
        setAccess(error ? 'error' : role === 'tesoureiro' || role === 'pastor' ? role : 'unassigned')
      } catch {
        if (active) setAccess('error')
      }
    })()
    return () => { active = false }
  }, [userId, attempt])

  if (access === 'loading') return <Spinner label="Verificando permissões..." />
  if (access === 'error' || access === 'unassigned') {
    return <main className="grid min-h-screen place-items-center bg-canvas p-5">
      <section className="max-w-md rounded-2xl bg-white p-6 shadow-card">
        <h1 className="text-xl font-bold text-ink">{access === 'error' ? 'Não foi possível verificar o acesso' : 'Acesso ainda não configurado'}</h1>
        <p className="mt-2 text-slate-600">{access === 'error' ? 'Tente novamente em instantes.' : 'Peça ao administrador para atribuir um perfil à sua conta.'}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => { setAccess('loading'); setAttempt((current) => current + 1) }}>Verificar novamente</Button>
          <Button variant="secondary" onClick={() => void signOut()}>Sair</Button>
        </div>
      </section>
    </main>
  }

  const canEdit = access === 'tesoureiro'
  return <DataProvider role={access}>
    <AppShell canEdit={canEdit}>
      <Suspense fallback={<Spinner label="Abrindo página..." />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/relatorio" element={<Report />} />
          {canEdit && <Route path="/livro-caixa" element={<Ledger />} />}
          {canEdit && <Route path="/configuracoes" element={<Settings />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  </DataProvider>
}

export default function App() { return <Routes><Route path="/login" element={<Login />} /><Route path="/*" element={<ProtectedApp />} /></Routes> }
