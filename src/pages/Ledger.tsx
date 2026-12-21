import { ArrowDownRight, ArrowUpRight, ExternalLink, FileSearch, Landmark, Paperclip, Pencil, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { TransactionForm } from '../components/TransactionForm'
import { Button, EmptyState, Input, Modal, Select, Spinner } from '../components/ui'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { brl, formatShortDate } from '../lib/format'
import { getAvailableMonths } from '../lib/periods'
import { supabase } from '../lib/supabase'
import type { Lancamento } from '../types'

const payments = ['PIX', 'Dinheiro em Espécie', 'Transferência/TED', 'Cartão']

export function Ledger() {
  const { lancamentos, categorias, configuracao, loading, deleteLancamento } = useData()
  const { notify } = useToast()
  const [period, setPeriod] = useState('todos')
  const [type, setType] = useState('todos')
  const [category, setCategory] = useState('todos')
  const [payment, setPayment] = useState('todos')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Lancamento | null>(null)
  const [deleting, setDeleting] = useState<Lancamento | null>(null)
  const [busy, setBusy] = useState(false)
  const [openingFile, setOpeningFile] = useState<string | null>(null)
  const months = useMemo(() => getAvailableMonths(configuracao?.data_inicio_atividade, lancamentos), [configuracao?.data_inicio_atividade, lancamentos])
  const filtered = lancamentos.filter((l) => (period === 'todos' || l.data.startsWith(period)) && (type === 'todos' || l.tipo === type) && (category === 'todos' || l.categoria_id === category) && (payment === 'todos' || l.forma_pagamento === payment) && (!query || `${l.descricao} ${l.ofertante ?? ''}`.toLowerCase().includes(query.toLowerCase())))
  const totalIn = filtered.filter((l) => l.tipo === 'entrada').reduce((sum, l) => sum + Number(l.valor), 0)
  const totalOut = filtered.filter((l) => l.tipo === 'saida').reduce((sum, l) => sum + Number(l.valor), 0)
  const periodResult = totalIn - totalOut

  async function openAttachment(entry: Lancamento) {
    if (!entry.comprovante_url) return
    if (/^https?:\/\//i.test(entry.comprovante_url)) {
      window.open(entry.comprovante_url, '_blank', 'noopener,noreferrer')
      return
    }
    if (!entry.comprovante_url.includes('/')) return notify(`Referência do comprovante: ${entry.comprovante_url}`)
    setOpeningFile(entry.id)
    try {
      const { data, error } = await supabase.storage.from('comprovantes').createSignedUrl(entry.comprovante_url, 60)
      if (error) throw error
      window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Não foi possível abrir o comprovante.', 'error')
    } finally {
      setOpeningFile(null)
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    setBusy(true)
    try { await deleteLancamento(deleting); notify('Lançamento e comprovante excluídos.'); setDeleting(null) }
    catch (err) { notify(err instanceof Error ? err.message : 'Não foi possível excluir.', 'error') }
    finally { setBusy(false) }
  }

  return <div className="space-y-6">
    <header><p className="text-sm font-bold uppercase tracking-widest text-brand">Central de movimentações</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Livro-caixa</h1><p className="mt-1 text-slate-500">Consulte, concilie e gerencie todo o histórico financeiro.</p></header>

    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="relative md:col-span-2 xl:col-span-1"><Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" /><Input className="pl-11" placeholder="Buscar descrição ou ofertante" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <Select aria-label="Período" value={period} onChange={(e) => setPeriod(e.target.value)}><option value="todos">Todo o histórico</option>{months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</Select>
        <Select aria-label="Tipo" value={type} onChange={(e) => { setType(e.target.value); setCategory('todos') }}><option value="todos">Entradas e saídas</option><option value="entrada">Somente entradas</option><option value="saida">Somente saídas</option></Select>
        <Select aria-label="Categoria" value={category} onChange={(e) => setCategory(e.target.value)}><option value="todos">Todas as categorias</option>{categorias.filter((c) => type === 'todos' || c.tipo === type).map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</Select>
        <Select aria-label="Forma de pagamento" value={payment} onChange={(e) => setPayment(e.target.value)}><option value="todos">Todas as formas</option>{payments.map((p) => <option key={p}>{p}</option>)}</Select>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500"><span>{filtered.length} {filtered.length === 1 ? 'movimentação' : 'movimentações'}</span><span>•</span><span>{period === 'todos' ? 'Histórico completo' : months.find((m) => m.value === period)?.label}</span>{payment !== 'todos' && <><span>•</span><span className="rounded-full bg-blue-50 px-2.5 py-1 text-brand">{payment}</span></>}</div>
    </section>

    <section className="grid gap-3 sm:grid-cols-3">
      <Metric label="Entradas filtradas" value={totalIn} icon={ArrowUpRight} tone="green" />
      <Metric label="Saídas filtradas" value={totalOut} icon={ArrowDownRight} tone="red" />
      <Metric label="Resultado filtrado" value={periodResult} icon={Landmark} tone={periodResult >= 0 ? 'blue' : 'red'} />
    </section>

    {loading ? <div className="rounded-2xl bg-white"><Spinner /></div> : filtered.length ? <>
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card lg:block"><table className="w-full text-left"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Data</th><th className="px-5 py-4">Descrição</th><th className="px-5 py-4">Categoria</th><th className="px-5 py-4">Pagamento</th><th className="px-5 py-4 text-right">Valor</th><th className="px-5 py-4 text-right">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((l) => <tr key={l.id} className="hover:bg-slate-50/70"><td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{formatShortDate(l.data)}</td><td className="max-w-xs px-5 py-4"><p className="truncate text-sm font-bold text-slate-700">{l.descricao}</p>{l.ofertante && <p className="truncate text-xs text-slate-500">{l.ofertante}</p>}</td><td className="px-5 py-4 text-sm text-slate-600">{l.categorias?.nome}</td><td className="px-5 py-4 text-sm text-slate-600">{l.forma_pagamento}</td><td className={`whitespace-nowrap px-5 py-4 text-right text-sm font-extrabold ${l.tipo === 'entrada' ? 'text-entry' : 'text-exit'}`}>{l.tipo === 'entrada' ? '+' : '−'} {brl.format(Number(l.valor))}</td><td className="px-5 py-4"><div className="flex justify-end gap-1">{l.comprovante_url && <button onClick={() => openAttachment(l)} disabled={openingFile === l.id} className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-brand disabled:opacity-50" title="Abrir comprovante"><ExternalLink className="h-4 w-4" /></button>}<button onClick={() => setEditing(l)} className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-brand" title="Editar"><Pencil className="h-4 w-4" /></button><button onClick={() => setDeleting(l)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-exit" title="Excluir"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>
      <div className="grid gap-3 lg:hidden">{filtered.map((l) => <article key={l.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card"><div className="flex justify-between gap-3"><div className="min-w-0"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${l.tipo === 'entrada' ? 'bg-emerald-50 text-entry' : 'bg-red-50 text-exit'}`}>{l.tipo === 'entrada' ? 'Entrada' : 'Saída'}</span><h3 className="mt-2 truncate font-bold text-slate-800">{l.descricao}</h3><p className="mt-1 text-sm text-slate-500">{l.categorias?.nome} • {formatShortDate(l.data)}</p></div><p className={`whitespace-nowrap font-extrabold ${l.tipo === 'entrada' ? 'text-entry' : 'text-exit'}`}>{l.tipo === 'entrada' ? '+' : '−'} {brl.format(Number(l.valor))}</p></div><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><p className="text-xs text-slate-500">{l.forma_pagamento}</p><div className="flex gap-2">{l.comprovante_url && <button onClick={() => openAttachment(l)} disabled={openingFile === l.id} className="rounded-lg bg-blue-50 p-2 text-brand" aria-label="Abrir comprovante"><Paperclip className="h-4 w-4" /></button>}<button onClick={() => setEditing(l)} className="rounded-lg bg-slate-100 p-2 text-slate-600" aria-label="Editar"><Pencil className="h-4 w-4" /></button><button onClick={() => setDeleting(l)} className="rounded-lg bg-red-50 p-2 text-exit" aria-label="Excluir"><Trash2 className="h-4 w-4" /></button></div></div></article>)}</div>
    </> : <EmptyState icon={<FileSearch />} title="Nenhum lançamento encontrado" description="Ajuste os filtros ou cadastre uma nova movimentação." />}
    <Modal open={Boolean(editing)} title="Editar lançamento" onClose={() => setEditing(null)}>{editing && <TransactionForm initial={editing} onDone={() => setEditing(null)} />}</Modal>
    <Modal open={Boolean(deleting)} title="Excluir lançamento" onClose={() => setDeleting(null)} size="sm"><div className="p-6"><p className="text-slate-600">Tem certeza que deseja excluir <strong className="text-slate-800">{deleting?.descricao}</strong>? O comprovante anexado também será removido.</p><div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="danger" loading={busy} onClick={confirmDelete}><Trash2 className="h-4 w-4" />Excluir</Button></div></div></Modal>
  </div>
}

function Metric({ label, value, icon: Icon, tone }: { label: string; value: number; icon: typeof ArrowUpRight; tone: 'green' | 'red' | 'blue' }) {
  const colors = tone === 'green' ? 'bg-emerald-50 text-entry' : tone === 'red' ? 'bg-red-50 text-exit' : 'bg-blue-50 text-brand'
  return <article className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card"><span className={`rounded-xl p-2.5 ${colors}`}><Icon className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-lg font-extrabold text-ink">{brl.format(value)}</p></div></article>
}
