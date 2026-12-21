import { Building2, CalendarRange, CirclePlus, ShieldCheck, Tags, UsersRound } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Button, Field, Input, Select } from '../components/ui'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { today } from '../lib/format'
import { supabase } from '../lib/supabase'
import type { ConfiguracaoInput, Tipo } from '../types'

const defaultSettings: ConfiguracaoInput = {
  nome_igreja: '',
  documento: '',
  endereco: '',
  cidade: '',
  pastor_presidente: '',
  tesoureiro: '',
  data_inicio_atividade: `${today().slice(0, 7)}-01`,
}

export function Settings() {
  const { configuracao, categorias, saveConfiguracao, addCategoria, toggleCategoria } = useData()
  const { notify } = useToast()
  const [settings, setSettings] = useState<ConfiguracaoInput>(defaultSettings)
  const [catName, setCatName] = useState('')
  const [catType, setCatType] = useState<Tipo>('entrada')
  const [savingSettings, setSavingSettings] = useState(false)
  const [savingCat, setSavingCat] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    if (!configuracao) return
    setSettings({
      nome_igreja: configuracao.nome_igreja || '',
      documento: configuracao.documento || '',
      endereco: configuracao.endereco || '',
      cidade: configuracao.cidade || '',
      pastor_presidente: configuracao.pastor_presidente || '',
      tesoureiro: configuracao.tesoureiro || '',
      data_inicio_atividade: configuracao.data_inicio_atividade || defaultSettings.data_inicio_atividade,
    })
  }, [configuracao])

  function update<K extends keyof ConfiguracaoInput>(key: K, value: ConfiguracaoInput[K]) {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  async function saveOrganization(e: FormEvent) {
    e.preventDefault()
    if (!settings.nome_igreja.trim()) return
    setSavingSettings(true)
    try {
      await saveConfiguracao({ ...settings, nome_igreja: settings.nome_igreja.trim() })
      notify('Dados institucionais atualizados.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao salvar.'
      notify(message.includes('column') ? 'A atualização do banco de dados precisa ser aplicada antes de salvar estes campos.' : message, 'error')
    } finally {
      setSavingSettings(false)
    }
  }

  async function category(e: FormEvent) { e.preventDefault(); if (!catName.trim()) return; setSavingCat(true); try { await addCategoria(catName.trim(), catType); setCatName(''); notify('Nova categoria adicionada.') } catch (err) { notify(err instanceof Error ? err.message : 'Erro ao adicionar categoria.', 'error') } finally { setSavingCat(false) } }
  async function toggle(id: string) { const item = categorias.find((c) => c.id === id); if (!item) return; try { await toggleCategoria(item); notify(item.ativa ? 'Categoria inativada.' : 'Categoria ativada.') } catch (err) { notify(err instanceof Error ? err.message : 'Erro ao atualizar.', 'error') } }

  async function changePassword(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) return notify('A nova senha precisa ter pelo menos 8 caracteres.', 'error')
    if (password !== passwordConfirmation) return notify('As senhas informadas não são iguais.', 'error')
    setSavingPassword(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      setPassword('')
      setPasswordConfirmation('')
      notify('Senha alterada com sucesso.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Não foi possível alterar a senha.', 'error')
    } finally {
      setSavingPassword(false)
    }
  }

  return <div className="space-y-7">
    <header><p className="text-sm font-bold uppercase tracking-widest text-brand">Administração</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Configurações</h1><p className="mt-1 text-slate-500">Personalize a organização, os relatórios e as regras operacionais.</p></header>

    <form onSubmit={saveOrganization} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-blue-50 p-2.5 text-brand"><Building2 className="h-5 w-5" /></span><div><h2 className="font-extrabold text-ink">Dados institucionais</h2><p className="text-sm text-slate-500">Informações exibidas na plataforma e nos documentos oficiais.</p></div></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Nome da organização"><Input required value={settings.nome_igreja} placeholder="Ex.: Igreja Comunidade da Graça" onChange={(e) => update('nome_igreja', e.target.value)} /></Field></div>
        <Field label="CNPJ ou identificação" hint="Opcional"><Input value={settings.documento || ''} placeholder="Ex.: CNPJ 00.000.000/0001-00" onChange={(e) => update('documento', e.target.value)} /></Field>
        <Field label="Cidade / UF" hint="Opcional"><Input value={settings.cidade || ''} placeholder="Ex.: Florianópolis / SC" onChange={(e) => update('cidade', e.target.value)} /></Field>
        <div className="sm:col-span-2"><Field label="Endereço" hint="Opcional"><Input value={settings.endereco || ''} placeholder="Rua, número e bairro" onChange={(e) => update('endereco', e.target.value)} /></Field></div>
      </div>
      <div className="my-7 border-t border-slate-100" />
      <div className="flex items-center gap-3"><span className="rounded-xl bg-violet-50 p-2.5 text-violet-700"><UsersRound className="h-5 w-5" /></span><div><h3 className="font-extrabold text-ink">Responsáveis</h3><p className="text-sm text-slate-500">Nomes que aparecerão nas linhas de assinatura do relatório.</p></div></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Pastor Presidente" hint="Opcional"><Input value={settings.pastor_presidente || ''} placeholder="Nome completo" onChange={(e) => update('pastor_presidente', e.target.value)} /></Field><Field label="Tesoureiro(a)" hint="Opcional"><Input value={settings.tesoureiro || ''} placeholder="Nome completo" onChange={(e) => update('tesoureiro', e.target.value)} /></Field></div>
      <div className="my-7 border-t border-slate-100" />
      <div className="flex items-center gap-3"><span className="rounded-xl bg-amber-50 p-2.5 text-amber-700"><CalendarRange className="h-5 w-5" /></span><div><h3 className="font-extrabold text-ink">Início da operação</h3><p className="text-sm text-slate-500">Os seletores de período não mostrarão meses anteriores a esta data.</p></div></div>
      <div className="mt-5 max-w-sm"><Field label="Data de início das atividades"><Input type="date" max={today()} required value={settings.data_inicio_atividade} onChange={(e) => update('data_inicio_atividade', e.target.value)} /></Field></div>
      <div className="mt-7 flex justify-end"><Button type="submit" loading={savingSettings}>Salvar configurações</Button></div>
    </form>

    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7"><div className="flex items-center gap-3"><span className="rounded-xl bg-emerald-50 p-2.5 text-entry"><ShieldCheck className="h-5 w-5" /></span><div><h2 className="font-extrabold text-ink">Segurança da conta</h2><p className="text-sm text-slate-500">Cada usuário pode definir uma senha que somente ele conhece.</p></div></div><form onSubmit={changePassword} className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><Field label="Nova senha"><Input type="password" autoComplete="new-password" required minLength={8} value={password} placeholder="Mínimo de 8 caracteres" onChange={(e) => setPassword(e.target.value)} /></Field><Field label="Confirmar nova senha"><Input type="password" autoComplete="new-password" required minLength={8} value={passwordConfirmation} placeholder="Digite novamente" onChange={(e) => setPasswordConfirmation(e.target.value)} /></Field><Button type="submit" loading={savingPassword}>Alterar senha</Button></form></section>

    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7"><div className="flex items-center gap-3"><span className="rounded-xl bg-violet-50 p-2.5 text-violet-700"><Tags className="h-5 w-5" /></span><div><h2 className="font-extrabold text-ink">Plano de categorias</h2><p className="text-sm text-slate-500">Mantenha a classificação financeira padronizada.</p></div></div><form onSubmit={category} className="mt-6 grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end"><Field label="Nova categoria"><Input required value={catName} placeholder="Nome da categoria" onChange={(e) => setCatName(e.target.value)} /></Field><Field label="Tipo"><Select value={catType} onChange={(e) => setCatType(e.target.value as Tipo)}><option value="entrada">Entrada</option><option value="saida">Saída</option></Select></Field><Button type="submit" loading={savingCat}><CirclePlus className="h-4 w-4" />Adicionar</Button></form>
      <div className="mt-7 grid gap-6 md:grid-cols-2"><CategoryList title="Categorias de entrada" items={categorias.filter((c) => c.tipo === 'entrada')} onToggle={toggle} /><CategoryList title="Categorias de saída" items={categorias.filter((c) => c.tipo === 'saida')} onToggle={toggle} /></div>
    </section>
  </div>
}

function CategoryList({ title, items, onToggle }: { title: string; items: ReturnType<typeof useData>['categorias']; onToggle: (id: string) => void }) { return <div><h3 className="mb-2 text-sm font-extrabold text-slate-700">{title}</h3><div className="divide-y divide-slate-100 rounded-xl border border-slate-200">{items.map((c) => <div key={c.id} className="flex items-center justify-between gap-3 px-4 py-3"><div className="min-w-0"><p className={`truncate text-sm font-semibold ${c.ativa ? 'text-slate-700' : 'text-slate-400 line-through'}`}>{c.nome}</p><p className="text-xs text-slate-400">{c.ativa ? 'Disponível para lançamentos' : 'Inativa'}</p></div><button onClick={() => onToggle(c.id)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${c.ativa ? 'bg-entry' : 'bg-slate-300'}`} aria-label={c.ativa ? `Inativar ${c.nome}` : `Ativar ${c.nome}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${c.ativa ? 'left-6' : 'left-1'}`} /></button></div>)}</div></div> }
