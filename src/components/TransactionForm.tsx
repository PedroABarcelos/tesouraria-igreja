import { ArrowDownCircle, ArrowUpCircle, FileCheck2, Paperclip, Trash2, UploadCloud } from 'lucide-react'
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { currencyInput, parseCurrency, today } from '../lib/format'
import { supabase } from '../lib/supabase'
import type { FormaPagamento, Lancamento, LancamentoInput, Tipo } from '../types'
import { Button, Field, Input, Select } from './ui'

const payments: FormaPagamento[] = ['PIX', 'Dinheiro em Espécie', 'Transferência/TED', 'Cartão']
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

function isStoredFile(value: string | null | undefined) {
  return Boolean(value && !value.startsWith('http') && value.includes('/'))
}

function displayFileName(value: string) {
  const fileName = value.split('/').pop() || 'Comprovante anexado'
  return fileName.replace(/^[0-9a-f-]{36}-/i, '')
}

function safeFileName(name: string) {
  return name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-').slice(-100)
}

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
  const [attachment, setAttachment] = useState<File | null>(null)
  const [removeAttachment, setRemoveAttachment] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const available = useMemo(() => categorias.filter((c) => c.tipo === tipo && (c.ativa || c.id === initial?.categoria_id)), [categorias, tipo, initial])
  const selectedCategoryId = available.some((c) => c.id === categoriaId) ? categoriaId : (available[0]?.id ?? '')
  const currentAttachment = !removeAttachment ? initial?.comprovante_url : null

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!ALLOWED_TYPES.includes(file.type)) return setError('Formato não permitido. Envie imagem, PDF, DOC ou DOCX.')
    if (file.size > MAX_FILE_SIZE) return setError('O comprovante deve ter no máximo 10 MB.')
    setError('')
    setAttachment(file)
    setRemoveAttachment(false)
  }

  async function uploadFile(file: File) {
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) throw authError || new Error('Sessão expirada. Entre novamente.')
    const path = `${authData.user.id}/${crypto.randomUUID()}-${safeFileName(file.name)}`
    const { error: uploadError } = await supabase.storage.from('comprovantes').upload(path, file, { contentType: file.type, upsert: false })
    if (uploadError) throw uploadError
    return path
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const numeric = parseCurrency(valor)
    if (!numeric || numeric <= 0) return setError('Informe um valor maior que zero.')
    if (!selectedCategoryId || !descricao.trim()) return setError('Preencha a categoria e a descrição.')
    setError('')
    setSaving(true)
    let uploadedPath: string | null = null

    try {
      if (attachment) uploadedPath = await uploadFile(attachment)
      const input: LancamentoInput = {
        data,
        valor: numeric,
        tipo,
        categoria_id: selectedCategoryId,
        forma_pagamento: pagamento,
        descricao: descricao.trim(),
        ofertante: tipo === 'entrada' ? (ofertante.trim() || 'Anônimo / Oferta Geral') : null,
        comprovante_url: uploadedPath || (removeAttachment ? null : initial?.comprovante_url ?? null),
      }
      await saveLancamento(input, initial?.id)

      if ((uploadedPath || removeAttachment) && isStoredFile(initial?.comprovante_url)) {
        await supabase.storage.from('comprovantes').remove([initial!.comprovante_url!])
      }
      notify(initial ? 'Lançamento atualizado com sucesso.' : 'Lançamento salvo no livro-caixa.')
      onDone()
    } catch (err) {
      if (uploadedPath) await supabase.storage.from('comprovantes').remove([uploadedPath])
      const message = err instanceof Error ? err.message : 'Não foi possível salvar o lançamento.'
      notify(message.includes('Bucket not found') ? 'O armazenamento de comprovantes ainda precisa ser ativado pelo administrador.' : message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return <form onSubmit={submit} className="p-5 sm:p-6">
    <div className="mb-6 grid grid-cols-2 gap-3 rounded-2xl bg-slate-100 p-1.5">
      <button type="button" onClick={() => setTipo('entrada')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-extrabold transition ${tipo === 'entrada' ? 'bg-white text-entry shadow-sm ring-1 ring-emerald-200' : 'text-slate-500'}`}><ArrowUpCircle className="h-5 w-5" />Entrada</button>
      <button type="button" onClick={() => setTipo('saida')} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-extrabold transition ${tipo === 'saida' ? 'bg-white text-exit shadow-sm ring-1 ring-red-200' : 'text-slate-500'}`}><ArrowDownCircle className="h-5 w-5" />Saída</button>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Data"><Input type="date" max={today()} required value={data} onChange={(e) => setData(e.target.value)} /></Field>
      <Field label="Valor"><Input inputMode="numeric" required placeholder="R$ 0,00" value={valor} onChange={(e) => setValor(currencyInput(e.target.value))} /></Field>
      <Field label="Categoria"><Select required value={selectedCategoryId} onChange={(e) => setCategoriaId(e.target.value)}><option value="">Selecione</option>{available.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</Select></Field>
      <Field label="Forma de pagamento"><Select value={pagamento} onChange={(e) => setPagamento(e.target.value as FormaPagamento)}>{payments.map((p) => <option key={p}>{p}</option>)}</Select></Field>
      <div className="sm:col-span-2"><Field label="Descrição / observação"><Input required maxLength={180} placeholder={tipo === 'entrada' ? 'Ex.: Oferta do culto de domingo' : 'Ex.: Conta de energia elétrica'} value={descricao} onChange={(e) => setDescricao(e.target.value)} /></Field></div>
      {tipo === 'entrada' && <div className="sm:col-span-2"><Field label="Dizimista / ofertante" hint="Opcional"><Input value={ofertante} onChange={(e) => setOfertante(e.target.value)} /></Field></div>}
      <div className="sm:col-span-2">
        <span className="mb-1.5 block text-sm font-semibold text-slate-700">Comprovante</span>
          {attachment ? <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3"><FileCheck2 className="h-5 w-5 shrink-0 text-brand" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-700">{attachment.name}</p><p className="text-xs text-slate-500">{(attachment.size / 1024 / 1024).toFixed(2)} MB • pronto para enviar</p></div><button type="button" onClick={() => setAttachment(null)} className="rounded-lg p-2 text-slate-500 hover:bg-white" aria-label="Remover arquivo"><Trash2 className="h-4 w-4" /></button></div>
          : currentAttachment ? <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"><Paperclip className="h-5 w-5 shrink-0 text-slate-500" /><p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-700">{isStoredFile(currentAttachment) ? displayFileName(currentAttachment) : 'Comprovante externo existente'}</p><button type="button" onClick={() => setRemoveAttachment(true)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-exit" aria-label="Remover comprovante"><Trash2 className="h-4 w-4" /></button></div>
          : <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 text-center transition hover:border-brand/40 hover:bg-blue-50/50"><UploadCloud className="mb-2 h-6 w-6 text-brand" /><span className="text-sm font-bold text-slate-700">Selecionar comprovante</span><span className="mt-1 text-xs text-slate-500">Toque para escolher uma foto ou documento</span><input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx" onChange={selectFile} /></label>}
        <span className="mt-1 block text-xs text-slate-500">Opcional • Imagem, PDF, DOC ou DOCX • máximo de 10 MB</span>
      </div>
    </div>
    {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={onDone}>Cancelar</Button><Button type="submit" loading={saving}>{initial ? 'Salvar alterações' : 'Adicionar lançamento'}</Button></div>
  </form>
}
