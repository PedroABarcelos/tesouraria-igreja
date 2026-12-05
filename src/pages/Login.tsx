import { useState, type FormEvent } from 'react'
import { Building2, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
import { Button, Field, Input } from '../components/ui'

export function Login() {
  const { user, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  if (user) return <Navigate to="/" replace />

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setLoading(true)
    try { await signIn(email.trim(), password) }
    catch (err) {
      const message = err instanceof Error ? err.message : ''
      setError(message.includes('Invalid login') ? 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.' : message || 'Não foi possível entrar. Tente novamente.')
    } finally { setLoading(false) }
  }

  return <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
    <section className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[80px] border-white/5" /><div className="absolute -bottom-36 left-20 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="relative flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10"><Building2 className="h-6 w-6 text-blue-200" /></div><div><p className="font-extrabold">Tesouraria</p><p className="text-xs text-blue-200">Controle de caixa</p></div></div>
      <div className="relative max-w-xl"><p className="mb-5 text-sm font-bold uppercase tracking-[0.22em] text-blue-300">Transparência que fortalece</p><h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight">Cuidar dos recursos também é parte da missão.</h1><p className="mt-6 max-w-lg text-lg leading-relaxed text-blue-100">Registre, acompanhe e preste contas com clareza — em um só lugar.</p></div>
      <p className="relative text-sm text-blue-300">Ambiente seguro • Acesso restrito</p>
    </section>
    <section className="flex items-center justify-center bg-canvas px-5 py-10"><div className="w-full max-w-md">
      <div className="mb-10 flex items-center gap-3 lg:hidden"><div className="grid h-11 w-11 place-items-center rounded-xl bg-ink text-white"><Building2 className="h-6 w-6" /></div><div><p className="font-extrabold text-ink">Tesouraria</p><p className="text-xs text-slate-500">Controle de caixa</p></div></div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-9"><h2 className="text-3xl font-extrabold tracking-tight text-ink">Bem-vindo</h2><p className="mt-2 text-slate-500">Entre com os dados fornecidos pelo administrador.</p>
        {!isSupabaseConfigured && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Configure <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> no arquivo <code>.env.local</code>.</div>}
        <form onSubmit={submit} className="mt-7 space-y-5"><Field label="E-mail"><div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" /><Input className="pl-11" type="email" autoComplete="email" required placeholder="voce@igreja.org" value={email} onChange={(e) => setEmail(e.target.value)} /></div></Field><Field label="Senha"><div className="relative"><LockKeyhole className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" /><Input className="pl-11 pr-11" type={show ? 'text' : 'password'} autoComplete="current-password" required placeholder="Sua senha" value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:text-slate-700" aria-label={show ? 'Ocultar senha' : 'Exibir senha'}>{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div></Field>{error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div>}<Button type="submit" loading={loading} className="w-full">Entrar no sistema</Button></form>
      </div><p className="mt-6 text-center text-xs text-slate-400">Acesso exclusivo para usuários autorizados.</p>
    </div></section>
  </main>
}
