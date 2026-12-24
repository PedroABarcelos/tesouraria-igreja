import { BarChart3, BookOpen, FileText, LogOut, Menu, Plus, Settings, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../contexts/DataContext'
import { BrandMark } from './BrandMark'
import { TransactionForm } from './TransactionForm'
import { Modal } from './ui'

const nav = [
  { to: '/', label: 'Painel financeiro', icon: BarChart3 },
  { to: '/livro-caixa', label: 'Livro-caixa', icon: BookOpen, editorOnly: true },
  { to: '/relatorio', label: 'Relatórios', icon: FileText },
  { to: '/configuracoes', label: 'Configurações', icon: Settings, editorOnly: true },
]

export function AppShell({ children, canEdit }: { children: ReactNode; canEdit: boolean }) {
  const [menu, setMenu] = useState(false)
  const [newEntry, setNewEntry] = useState(false)
  const { signOut, user } = useAuth()
  const { configuracao } = useData()
  const name = configuracao?.nome_igreja || 'Sua organização'

  return (
    <div className="min-h-screen bg-canvas text-slate-800">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 transform flex-col overflow-hidden bg-ink text-white transition-transform duration-300 lg:translate-x-0 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="pointer-events-none absolute -right-24 -top-20 h-64 w-64 rounded-full border-[52px] border-white/[0.035]" />
        <div className="relative flex min-h-28 items-center border-b border-white/10 px-6">
          <div className="min-w-0 flex-1">
            <BrandMark tone="light" compact />
            <p className="mt-3 truncate text-xs font-medium tracking-wide text-blue-100/70">{name}</p>
          </div>
          <button onClick={() => setMenu(false)} className="ml-auto rounded-lg p-2 text-cream/70 hover:bg-white/10 lg:hidden" aria-label="Fechar menu"><X /></button>
        </div>
        <nav className="relative flex-1 space-y-1 p-4" aria-label="Navegação principal">
          {nav.filter((item) => canEdit || !item.editorOnly).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenu(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? 'bg-cream text-ink shadow-lg' : 'text-cream/80 hover:bg-white/10 hover:text-white'}`}>
              <Icon className="h-5 w-5" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="relative border-t border-white/10 p-4">
          <p className="truncate px-3 text-xs text-cream/60">{user?.email}</p>
          <button onClick={() => signOut()} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-cream/80 hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" />Sair com segurança</button>
        </div>
      </aside>
      {menu && <button className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => setMenu(false)} aria-label="Fechar menu" />}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-brand/15 bg-white/90 px-4 backdrop-blur md:px-8 lg:h-20">
          <button onClick={() => setMenu(true)} className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Abrir menu"><Menu /></button>
          <div className="hidden lg:block"><p className="text-sm font-medium text-slate-500">Ambiente financeiro</p><p className="font-extrabold text-ink">{name}</p></div>
          {canEdit ? <button onClick={() => setNewEntry(true)} className="ml-auto inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"><Plus className="h-4 w-4" /><span className="hidden sm:inline">Novo lançamento</span><span className="sm:hidden">Lançar</span></button> : <span className="ml-auto text-sm font-semibold text-slate-600">Somente consulta</span>}
        </header>
        <main className="mx-auto max-w-[1500px] p-4 pb-24 md:p-8">{children}</main>
      </div>
      {canEdit && <button onClick={() => setNewEntry(true)} className="fixed bottom-5 right-5 z-20 grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-2xl ring-4 ring-white/80 lg:hidden" aria-label="Novo lançamento"><Plus className="h-6 w-6" /></button>}
      {canEdit && <Modal open={newEntry} title="Novo lançamento" onClose={() => setNewEntry(false)}><TransactionForm onDone={() => setNewEntry(false)} /></Modal>}
    </div>
  )
}
