import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { Categoria, Configuracao, Lancamento, LancamentoInput } from '../types'
import { useAuth } from './AuthContext'

interface DataContextValue {
  categorias: Categoria[]
  lancamentos: Lancamento[]
  configuracao: Configuracao | null
  loading: boolean
  refresh: () => Promise<void>
  saveLancamento: (input: LancamentoInput, id?: string) => Promise<void>
  deleteLancamento: (id: string) => Promise<void>
  saveChurchName: (nome: string) => Promise<void>
  addCategoria: (nome: string, tipo: 'entrada' | 'saida') => Promise<void>
  toggleCategoria: (categoria: Categoria) => Promise<void>
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([])
  const [configuracao, setConfiguracao] = useState<Configuracao | null>(null)
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const [cats, entries, settings] = await Promise.all([
      supabase.from('categorias').select('*').order('tipo').order('nome'),
      supabase.from('lancamentos').select('*, categorias(id,nome,tipo)').order('data', { ascending: false }).order('created_at', { ascending: false }),
      supabase.from('configuracoes').select('*').eq('id', 1).maybeSingle(),
    ])
    setLoading(false)
    const error = cats.error || entries.error || settings.error
    if (error) throw error
    setCategorias((cats.data ?? []) as Categoria[])
    setLancamentos((entries.data ?? []) as Lancamento[])
    setConfiguracao(settings.data as Configuracao | null)
  }, [user])

  useEffect(() => { refresh().catch(console.error) }, [refresh])

  const saveLancamento = async (input: LancamentoInput, id?: string) => {
    const query = id ? supabase.from('lancamentos').update(input).eq('id', id) : supabase.from('lancamentos').insert(input)
    const { error } = await query
    if (error) throw error
    await refresh()
  }

  const deleteLancamento = async (id: string) => {
    const { error } = await supabase.from('lancamentos').delete().eq('id', id)
    if (error) throw error
    await refresh()
  }

  const saveChurchName = async (nome_igreja: string) => {
    const { error } = await supabase.from('configuracoes').upsert({ id: 1, nome_igreja, updated_at: new Date().toISOString() })
    if (error) throw error
    await refresh()
  }

  const addCategoria = async (nome: string, tipo: 'entrada' | 'saida') => {
    const { error } = await supabase.from('categorias').insert({ nome, tipo })
    if (error) throw error
    await refresh()
  }

  const toggleCategoria = async (categoria: Categoria) => {
    const { error } = await supabase.from('categorias').update({ ativa: !categoria.ativa }).eq('id', categoria.id)
    if (error) throw error
    await refresh()
  }

  return <DataContext.Provider value={{ categorias, lancamentos, configuracao, loading, refresh, saveLancamento, deleteLancamento, saveChurchName, addCategoria, toggleCategoria }}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData deve ser usado dentro de DataProvider')
  return context
}
