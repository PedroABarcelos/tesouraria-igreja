import { Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BrandMark } from '../components/BrandMark'
import { Button } from '../components/ui'
import { useData } from '../contexts/DataContext'
import { brl, capitalize, formatShortDate, monthLabel, monthValue } from '../lib/format'

export function Report() {
  const { lancamentos, configuracao } = useData()
  const [month, setMonth] = useState(monthValue(new Date()))
  const months = useMemo(() => Array.from({ length: 36 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - i); return { value: monthValue(d), label: capitalize(monthLabel(d)) } }), [])
  const before = lancamentos.filter((l) => l.data < `${month}-01`).reduce((s, l) => s + (l.tipo === 'entrada' ? Number(l.valor) : -Number(l.valor)), 0)
  const period = lancamentos.filter((l) => l.data.startsWith(month))
  const inputs = period.filter((l) => l.tipo === 'entrada')
  const outputs = period.filter((l) => l.tipo === 'saida')
  const totalIn = inputs.reduce((s, l) => s + Number(l.valor), 0)
  const totalOut = outputs.reduce((s, l) => s + Number(l.valor), 0)
  const group = (items: typeof period) => { const map = new Map<string, number>(); items.forEach((l) => map.set(l.categorias?.nome || 'Sem categoria', (map.get(l.categorias?.nome || 'Sem categoria') || 0) + Number(l.valor))); return [...map.entries()].sort((a, b) => b[1] - a[1]) }
  const ref = months.find((m) => m.value === month)?.label || month

  return <div className="space-y-6"><header className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-widest text-brand">Transparência</p><h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">Prestação de contas</h1><p className="mt-1 text-slate-500">Consolide o período e gere um documento para assinatura.</p></div><div className="flex flex-col gap-3 sm:flex-row"><select value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">{months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}</select><Button onClick={() => window.print()}><Printer className="h-4 w-4" />Imprimir / Salvar PDF</Button></div></header>
    <article className="print-sheet rounded-2xl border border-brand/10 bg-white p-5 shadow-card sm:p-10"><header className="report-header border-b-2 border-brand pb-6 text-center"><BrandMark className="justify-center" /><p className="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">{configuracao?.nome_igreja || 'BALM Church'} • Cura para quem chegou cansado.</p><h2 className="mt-4 text-2xl font-extrabold text-ink">Relatório de Prestação de Contas</h2><p className="mt-1 text-sm text-slate-500">Período de referência: {ref}</p></header>
      <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Summary label="Saldo anterior" value={before} /><Summary label="Total de entradas" value={totalIn} tone="green" /><Summary label="Total de saídas" value={totalOut} tone="red" /><Summary label="Saldo final" value={before + totalIn - totalOut} /></section>
      <section className="mt-9 grid gap-8 md:grid-cols-2"><CategoryBlock title="Receitas por categoria" items={group(inputs)} tone="green" empty="Nenhuma entrada no período." /><CategoryBlock title="Despesas por categoria" items={group(outputs)} tone="red" empty="Nenhuma saída no período." /></section>
      <section className="mt-9"><h3 className="border-b border-slate-200 pb-2 font-extrabold text-ink">Movimentações do período</h3><div className="mt-2 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-xs uppercase text-slate-500"><th className="py-2 pr-3">Data</th><th className="py-2 pr-3">Descrição</th><th className="py-2 pr-3">Categoria</th><th className="py-2 pr-3">Forma de pagamento</th><th className="py-2 text-right">Valor</th></tr></thead><tbody className="divide-y divide-slate-100">{period.map((l) => <tr key={l.id}><td className="whitespace-nowrap py-2.5 pr-3">{formatShortDate(l.data)}</td><td className="py-2.5 pr-3">{l.descricao}</td><td className="py-2.5 pr-3">{l.categorias?.nome}</td><td className="whitespace-nowrap py-2.5 pr-3">{l.forma_pagamento}</td><td className={`whitespace-nowrap py-2.5 text-right font-bold ${l.tipo === 'entrada' ? 'text-entry' : 'text-exit'}`}>{l.tipo === 'entrada' ? '+' : '−'} {brl.format(Number(l.valor))}</td></tr>)}</tbody></table></div>{!period.length && <p className="py-8 text-center text-sm text-slate-500">Nenhuma movimentação registrada neste período.</p>}</section>
      <footer className="signature-grid mt-24 hidden grid-cols-2 gap-16 print:grid"><Signature label="Pastor Presidente" /><Signature label="Tesoureiro" /></footer>
      <p className="print-date mt-8 hidden text-center text-xs text-slate-400 print:block">Documento emitido em {new Date().toLocaleDateString('pt-BR')}.</p>
    </article>
  </div>
}

function Summary({ label, value, tone }: { label: string; value: number; tone?: 'green' | 'red' }) { return <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p><p className={`mt-2 text-lg font-extrabold ${tone === 'green' ? 'text-entry' : tone === 'red' ? 'text-exit' : 'text-ink'}`}>{brl.format(value)}</p></div> }
function CategoryBlock({ title, items, tone, empty }: { title: string; items: [string, number][]; tone: 'green' | 'red'; empty: string }) { return <div><h3 className="border-b border-slate-200 pb-2 font-extrabold text-ink">{title}</h3><div className="mt-2 divide-y divide-slate-100">{items.map(([name, value]) => <div key={name} className="flex justify-between gap-4 py-3 text-sm"><span className="text-slate-600">{name}</span><strong className={tone === 'green' ? 'text-entry' : 'text-exit'}>{brl.format(value)}</strong></div>)}{!items.length && <p className="py-5 text-sm text-slate-500">{empty}</p>}</div></div> }
function Signature({ label }: { label: string }) { return <div className="border-t border-slate-700 pt-2 text-center text-sm font-semibold text-slate-700">{label}</div> }
