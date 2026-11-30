import { useMemo, useState, type FormEvent } from 'react'
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { currencyInput, parseCurrency, today } from '../lib/format'
import type { FormaPagamento, Lancamento, LancamentoInput, Tipo } from '../types'
import { Button, Field, Input, Select } from './ui'

const payments: FormaPagamento[] = ['PIX', 'Dinheiro em Espécie', 'Transferência/TED', 'Cartão']

export function TransactionForm({ initial, onDone }: { initial?: Lancamento | null; onDone: () => void }) {
  const { categorias, saveLancamento } = useData()
  const { notify } = useToast()
  const [tipo, setTipo] = useState<Tipo>(initial?.tipo ?? 'entrada')
  const [data, setData] = useState(initial?.data ?? today())
  const [valor, setValor] = useState(initial ? currencyInput(initial.valor) : '')
  const [categoriaId, setCategoriaId] = useState(initial?.categoria_id ?? '')
  const [pagamento, setPagamento] = useState<FormaPagamento>(initial?.forma_pagamento ?? 'PIX')
  const [descricao, setDescricao] = useState(initial?.descricao ?? '')
  const [ofertante, setOfertante] = useState(initial?.ofertante ?? 'Anônimo / Oferta Geral')
  const [comprovante, setComprovante] = useState(initial?.comprovante_url ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const available = useMemo(() => categorias.filter((c) => c.tipo === tipo && (c.ativa || c.id === initial?.categoria_id)), [categorias, tipo, initial])
  const selectedCategoryId = available.some((c) => c.id === categoriaId) ? categoriaId : (available[0]?.id ?? '')

  async function submit(e: FormEvent) {
    e.preventDefault()
    const numeric = parseCurrency(valor)
    if (!numeric || numeric <= 0) return setError('Informe um valor maior que zero.')
    if (!selectedCategoryId || !descricao.trim()) return setError('Preencha a categoria e a descrição.')
    setError(''); setSaving(true)
    const input: LancamentoInput = { data, valor: numeric, tipo, categoria_id: selectedCategoryId, forma_pagamento: pagamento, descricao: descricao.trim(), ofertante: tipo === 'entrada' ? (ofertante.trim() || 'Anônimo / Oferta Geral') : null, comprovante_url: comprovante.trim() || null }
    try {
      await saveLancamento(input, initial?.id)
      notify(initial ? 'Lançamento atualizado com sucesso.' : 'Lançamento salvo no livro-caixa.')
      onDone()
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Não foi possível salvar o lançamento.', 'error')
    } finally { setSaving(false) }
  }

  return <form onSubmit={submit} className="p-5 sm:p-6">
    <div className="mb-6 grid grid-cols-2 gap-3 rounded-2xl bg-slate-100 p-1.5">
      <button type="button" onClick={() => setTipo('entrada')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-extrabold transition ${tipo === 'entrada' ? 'bg-white text-entry shadow-sm ring-1 ring-emerald-200' : 'text-slate-500'}`}><ArrowUpCircle className="h-5 w-5" />Entrada</button>
      <button type="button" onClick={() => setTipo('saida')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-extrabold transition ${tipo === 'saida' ? 'bg-white text-exit shadow-sm ring-1 ring-red-200' : 'text-slate-500'}`}><ArrowDownCircle className="h-5 w-5" />Saída</button>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Data"><Input type="date" required value={data} onChange={(e) => setData(e.target.value)} /></Field>
      <Field label="Valor"><Input inputMode="numeric" required placeholder="R$ 0,00" value={valor} onChange={(e) => setValor(currencyInput(e.target.value))} /></Field>
      <Field label="Categoria"><Select required value={selectedCategoryId} onChange={(e) => setCategoriaId(e.target.value)}><option value="">Selecione</option>{available.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</Select></Field>
      <Field label="Forma de pagamento"><Select value={pagamento} onChange={(e) => setPagamento(e.target.value as FormaPagamento)}>{payments.map((p) => <option key={p}>{p}</option>)}</Select></Field>
      <div className="sm:col-span-2"><Field label="Descrição / observação"><Input required maxLength={180} placeholder={tipo === 'entrada' ? 'Ex.: Oferta culto domingo à noite' : 'Ex.: Conta de luz'} value={descricao} onChange={(e) => setDescricao(e.target.value)} /></Field></div>
      {tipo === 'entrada' && <div className="sm:col-span-2"><Field label="Dizimista / ofertante" hint="Opcional"><Input value={ofertante} onChange={(e) => setOfertante(e.target.value)} /></Field></div>}
      <div className="sm:col-span-2"><Field label="Comprovante" hint="Opcional — link do Drive, nuvem ou referência da nota fiscal"><Input type="text" placeholder="https://... ou NF 12345" value={comprovante} onChange={(e) => setComprovante(e.target.value)} /></Field></div>
    </div>
    {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={onDone}>Cancelar</Button><Button type="submit" loading={saving}>{initial ? 'Salvar alterações' : 'Adicionar lançamento'}</Button></div>
  </form>
}
