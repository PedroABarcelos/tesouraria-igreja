import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { BrandMark } from '../components/BrandMark'
import { Button, Field, Input } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'

export function Login() {
  const { user, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  if (user) return <Navigate to="/" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email.trim(), password)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      setError(message.includes('Invalid login') ? 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.' : message || 'Não foi possível entrar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-ink p-10 lg:flex lg:items-center lg:justify-center">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border-[72px] border-white/[0.035]" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative grid w-full max-w-2xl grid-cols-[minmax(260px,360px)_1fr] items-center gap-10">
          <img src={`${import.meta.env.BASE_URL}brand/balm-church-poster.jpeg`} alt="BALM Church — Cura para quem chegou cansado" className="w-full rounded-[2rem] shadow-2xl shadow-black/30 ring-1 ring-white/10" />
          <div className="text-white">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#D7A04A]">Tesouraria</p>
            <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight">Cuidar com clareza também faz parte da missão.</h1>
            <p className="mt-5 text-base leading-relaxed text-cream/75">Controle de caixa e prestação de contas em um ambiente seguro e organizado.</p>
            <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-cream/70"><ShieldCheck className="h-5 w-5 text-[#D7A04A]" />Acesso exclusivo para usuários autorizados</div>
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><BrandMark compact /><p className="mt-3 text-sm font-semibold text-brand">Tesouraria</p></div>
          <div className="rounded-3xl border border-brand/15 bg-white p-6 shadow-card sm:p-9">
            <div className="mb-7 hidden lg:block"><BrandMark compact /></div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink">Bem-vindo</h2>
            <p className="mt-2 text-slate-500">Entre com os dados fornecidos pelo administrador.</p>
            {!isSupabaseConfigured && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Configure <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> no arquivo <code>.env.local</code>.</div>}
            <form onSubmit={submit} className="mt-7 space-y-5">
              <Field label="E-mail"><div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" /><Input className="pl-11" type="email" autoComplete="email" required placeholder="voce@igreja.org" value={email} onChange={(e) => setEmail(e.target.value)} /></div></Field>
              <Field label="Senha"><div className="relative"><LockKeyhole className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" /><Input className="pl-11 pr-11" type={show ? 'text' : 'password'} autoComplete="current-password" required placeholder="Sua senha" value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:text-slate-700" aria-label={show ? 'Ocultar senha' : 'Exibir senha'}>{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div></Field>
              {error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div>}
              <Button type="submit" loading={loading} className="w-full bg-brand hover:bg-[#985E18]">Entrar no sistema</Button>
            </form>
          </div>
          <p className="mt-6 text-center text-xs font-medium text-slate-400">BALM Church • Cura para quem chegou cansado.</p>
        </div>
      </section>
    </main>
  )
}
