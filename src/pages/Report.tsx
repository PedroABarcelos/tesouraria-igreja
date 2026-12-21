import { CheckCircle2, FileText, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BrandMark } from '../components/BrandMark'
import { Button } from '../components/ui'
import { useData } from '../contexts/DataContext'
import { brl, formatShortDate, monthValue } from '../lib/format'
import { getAvailableMonths } from '../lib/periods'
import type { Lancamento } from '../types'

export function Report() {
  const { lancamentos, configuracao } = useData()
  const [month, setMonth] = useState(monthValue(new Date()))
  const months = useMemo(() => getAvailableMonths(configuracao?.data_inicio_atividade, lancamentos), [configuracao?.data_inicio_atividade, lancamentos])
  const selectedMonth = months.some((item) => item.value === month) ? month : months[0]?.value || month
  const before = lancamentos.filter((l) => l.data < `${selectedMonth}-01`).reduce((sum, l) => sum + (l.tipo === 'entrada' ? Number(l.valor) : -Number(l.valor)), 0)
  const period = lancamentos.filter((l) => l.data.startsWith(selectedMonth)).sort((a, b) => a.data.localeCompare(b.data))
  const inputs = period.filter((l) => l.tipo === 'entrada')
  const outputs = period.filter((l) => l.tipo === 'saida')
  const totalIn = inputs.reduce((sum, l) => sum + Number(l.valor), 0)
  const totalOut = outputs.reduce((sum, l) => sum + Number(l.valor), 0)
  const result = totalIn - totalOut
  const finalBalance = before + result
  const reference = months.find((item) => item.value === selectedMonth)?.label || selectedMonth
  const documentCode = `PC-${selectedMonth.replace('-', '')}`

  const groupBy = (items: Lancamento[], key: (item: Lancamento) => string) => {
    const map = new Map<string, number>()
    items.forEach((item) => map.set(key(item), (map.get(key(item)) || 0) + Number(item.valor)))
    return [...map.entries()].sort((a, b) => b[1] - a[1])
  }

  const paymentGroups = groupBy(period, (item) => item.forma_pagamento)

  return <div className="space-y-6">
    <header className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-widest text-brand">Governança financeira</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Prestação de contas</h1><p className="mt-1 text-slate-500">Documento executivo para conferência, aprovação e arquivo.</p></div><div className="flex flex-col gap-3 sm:flex-row"><select value={selectedMonth} onChange={(e) => setMonth(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-brand">{months.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><Button onClick={() => window.print()}><Printer className="h-4 w-4" />Imprimir / Salvar PDF</Button></div></header>

    <article className="print-sheet overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <header className="report-header bg-ink px-6 py-7 text-white sm:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div><p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-200">Relatório financeiro mensal</p><h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{configuracao?.nome_igreja || 'Organização religiosa'}</h2><div className="mt-2 space-y-0.5 text-xs text-slate-300">{configuracao?.documento && <p>{configuracao.documento}</p>}{configuracao?.endereco && <p>{configuracao.endereco}</p>}{configuracao?.cidade && <p>{configuracao.cidade}</p>}</div></div>
          <div className="sm:text-right"><BrandMark tone="light" compact className="sm:justify-end" /><p className="mt-4 text-xs font-semibold text-slate-300">Documento {documentCode}</p></div>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5"><div><p className="text-xs uppercase tracking-wider text-slate-400">Competência</p><p className="mt-1 font-bold">{reference}</p></div><span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-200"><CheckCircle2 className="h-4 w-4" />Consolidado para conferência</span></div>
      </header>

      <div className="p-5 sm:p-10">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Summary label="Saldo anterior" value={before} /><Summary label="Receitas do período" value={totalIn} tone="green" /><Summary label="Despesas do período" value={totalOut} tone="red" /><Summary label="Saldo final" value={finalBalance} tone={finalBalance >= 0 ? 'blue' : 'red'} emphasis /></section>

        <section className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-5"><div className="flex items-start gap-3"><span className={`mt-0.5 rounded-lg p-2 ${result >= 0 ? 'bg-emerald-100 text-entry' : 'bg-red-100 text-exit'}`}><FileText className="h-5 w-5" /></span><div><h3 className="font-extrabold text-ink">Síntese executiva</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">No período de <strong>{reference}</strong>, foram registradas <strong>{inputs.length} receitas</strong> e <strong>{outputs.length} despesas</strong>. O resultado mensal foi de <strong className={result >= 0 ? 'text-entry' : 'text-exit'}>{brl.format(result)}</strong>, encerrando a competência com saldo acumulado de <strong>{brl.format(finalBalance)}</strong>.</p></div></div></section>

        <section className="mt-8 grid gap-8 md:grid-cols-2"><CategoryTable title="Composição das receitas" items={groupBy(inputs, (item) => item.categorias?.nome || 'Sem categoria')} total={totalIn} tone="green" empty="Nenhuma receita registrada." /><CategoryTable title="Composição das despesas" items={groupBy(outputs, (item) => item.categorias?.nome || 'Sem categoria')} total={totalOut} tone="red" empty="Nenhuma despesa registrada." /></section>

        <section className="mt-9"><SectionTitle title="Movimentação por forma de pagamento" subtitle="Consolidação dos meios utilizados no período" /><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{paymentGroups.map(([name, value]) => <div key={name} className="rounded-xl border border-slate-200 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{name}</p><p className="mt-2 text-lg font-extrabold text-ink">{brl.format(value)}</p><p className="mt-1 text-xs text-slate-400">{period.filter((item) => item.forma_pagamento === name).length} lançamento(s)</p></div>)}{!paymentGroups.length && <p className="text-sm text-slate-500">Nenhuma movimentação registrada.</p>}</div></section>

        <section className="mt-9"><SectionTitle title="Demonstrativo analítico" subtitle={`${period.length} lançamento(s) incluído(s) neste documento`} /><div className="mt-2 overflow-x-auto"><table className="report-table w-full text-left text-sm"><thead><tr className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><th className="px-2 py-3">Data</th><th className="px-2 py-3">Histórico</th><th className="px-2 py-3">Categoria</th><th className="px-2 py-3">Pagamento</th><th className="px-2 py-3 text-right">Valor</th></tr></thead><tbody className="divide-y divide-slate-100">{period.map((item) => <tr key={item.id}><td className="whitespace-nowrap px-2 py-3 text-slate-500">{formatShortDate(item.data)}</td><td className="px-2 py-3 font-semibold text-slate-700">{item.descricao}</td><td className="px-2 py-3 text-slate-600">{item.categorias?.nome}</td><td className="px-2 py-3 text-slate-600">{item.forma_pagamento}</td><td className={`whitespace-nowrap px-2 py-3 text-right font-extrabold ${item.tipo === 'entrada' ? 'text-entry' : 'text-exit'}`}>{item.tipo === 'entrada' ? '+' : '−'} {brl.format(Number(item.valor))}</td></tr>)}</tbody></table></div>{!period.length && <p className="py-8 text-center text-sm text-slate-500">Nenhuma movimentação registrada nesta competência.</p>}</section>

        <section className="mt-10 rounded-xl border border-slate-200 p-5 text-sm leading-relaxed text-slate-600"><p>Declaramos, para os devidos fins, que as informações apresentadas neste relatório refletem os registros financeiros da organização no período indicado e foram disponibilizadas para conferência e aprovação dos responsáveis.</p></section>

        <footer className="signature-grid mt-24 grid grid-cols-1 gap-16 sm:grid-cols-2"><Signature name={configuracao?.pastor_presidente} role="Pastor Presidente" /><Signature name={configuracao?.tesoureiro} role="Tesoureiro(a)" /></footer>
        <div className="print-date mt-10 flex items-center justify-between border-t border-slate-200 pt-4 text-[11px] text-slate-400"><span>{documentCode} • {configuracao?.nome_igreja || 'Organização religiosa'}</span><span>Emitido em {new Date().toLocaleDateString('pt-BR')} • Clareza Gestão Financeira</span></div>
      </div>
    </article>
  </div>
}

function Summary({ label, value, tone, emphasis }: { label: string; value: number; tone?: 'green' | 'red' | 'blue'; emphasis?: boolean }) {
  const color = tone === 'green' ? 'text-entry' : tone === 'red' ? 'text-exit' : tone === 'blue' ? 'text-brand' : 'text-ink'
  return <div className={`rounded-xl border p-4 ${emphasis ? 'border-brand/30 bg-blue-50/60' : 'border-slate-200 bg-white'}`}><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className={`mt-2 text-lg font-extrabold ${color}`}>{brl.format(value)}</p></div>
}

function CategoryTable({ title, items, total, tone, empty }: { title: string; items: [string, number][]; total: number; tone: 'green' | 'red'; empty: string }) {
  return <div><SectionTitle title={title} /><div className="mt-2 divide-y divide-slate-100 border-y border-slate-200">{items.map(([name, value]) => <div key={name} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 py-3 text-sm"><span className="text-slate-600">{name}</span><span className="text-xs font-semibold text-slate-400">{(total ? ((value / total) * 100).toFixed(1) : '0,0').replace('.', ',')}%</span><strong className={tone === 'green' ? 'text-entry' : 'text-exit'}>{brl.format(value)}</strong></div>)}{!items.length && <p className="py-5 text-sm text-slate-500">{empty}</p>}</div><div className="flex justify-between pt-3 text-sm font-extrabold text-ink"><span>Total</span><span>{brl.format(total)}</span></div></div>
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) { return <div><h3 className="font-extrabold text-ink">{title}</h3>{subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}</div> }
function Signature({ name, role }: { name?: string | null; role: string }) { return <div className="border-t border-slate-700 pt-2 text-center text-sm text-slate-700"><p className="font-bold">{name || 'Nome do responsável'}</p><p className="mt-0.5 text-xs text-slate-500">{role}</p></div> }
