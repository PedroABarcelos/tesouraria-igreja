import { BarChart3, Eye, EyeOff, FileCheck2, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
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

  return <main className="grid min-h-screen bg-canvas lg:grid-cols-[1.1fr_.9fr]">
    <section className="relative hidden overflow-hidden bg-ink p-12 lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full border-[80px] border-white/[0.025]" />
      <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />
      <BrandMark tone="light" />
      <div className="relative max-w-xl py-16">
        <span className="inline-flex rounded-full border border-blue-300/20 bg-blue-300/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-blue-200">Finanças com propósito</span>
        <h1 className="mt-6 text-5xl font-black leading-[1.08] tracking-tight text-white">Decisões claras.<br />Contas transparentes.</h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">Uma plataforma profissional para tesourarias que valorizam organização, segurança e prestação de contas.</p>
        <div className="mt-10 grid gap-3 sm:grid-cols-3"><Feature icon={BarChart3} label="Visão financeira" /><Feature icon={FileCheck2} label="Relatórios formais" /><Feature icon={ShieldCheck} label="Acesso protegido" /></div>
      </div>
      <p className="relative text-xs text-slate-500">Clareza Gestão Financeira • Tecnologia para organizações responsáveis</p>
    </section>

    <section className="flex items-center justify-center px-5 py-10 sm:px-10">
      <div className="w-full max-w-md">
        <div className="mb-9 lg:hidden"><BrandMark /><p className="mt-4 text-sm text-slate-500">Gestão financeira para igrejas e organizações.</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,35,65,0.10)] sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Área segura</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink">Acesse sua conta</h2>
          <p className="mt-2 text-slate-500">Use as credenciais fornecidas pelo administrador.</p>
          {!isSupabaseConfigured && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Configure <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> no arquivo <code>.env.local</code>.</div>}
          <form onSubmit={submit} className="mt-8 space-y-5">
            <Field label="E-mail"><div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" /><Input className="pl-11" type="email" autoComplete="email" required placeholder="voce@organizacao.org" value={email} onChange={(e) => setEmail(e.target.value)} /></div></Field>
            <Field label="Senha"><div className="relative"><LockKeyhole className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" /><Input className="pl-11 pr-11" type={show ? 'text' : 'password'} autoComplete="current-password" required placeholder="Sua senha" value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:text-slate-700" aria-label={show ? 'Ocultar senha' : 'Exibir senha'}>{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div></Field>
            {error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div>}
            <Button type="submit" loading={loading} className="w-full">Entrar na plataforma</Button>
          </form>
          <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs font-medium text-slate-400"><ShieldCheck className="h-4 w-4" />Ambiente protegido e acesso restrito</div>
        </div>
      </div>
    </section>
  </main>
}

function Feature({ icon: Icon, label }: { icon: typeof BarChart3; label: string }) { return <div className="rounded-xl border border-white/10 bg-white/[0.045] p-4"><Icon className="h-5 w-5 text-blue-300" /><p className="mt-3 text-sm font-bold text-slate-200">{label}</p></div> }
