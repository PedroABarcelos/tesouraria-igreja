export type Tipo = 'entrada' | 'saida'
export type FormaPagamento = 'PIX' | 'Dinheiro em Espécie' | 'Transferência/TED' | 'Cartão'

export interface Categoria {
  id: string
  nome: string
  tipo: Tipo
  ativa: boolean
  created_at: string
}

export interface Lancamento {
  id: string
  data: string
  valor: number
  tipo: Tipo
  categoria_id: string
  forma_pagamento: FormaPagamento
  descricao: string
  ofertante: string | null
  comprovante_url: string | null
  created_at: string
  updated_at: string
  categorias?: Pick<Categoria, 'id' | 'nome' | 'tipo'> | null
}

export interface Configuracao {
  id: number
  nome_igreja: string
  documento: string | null
  endereco: string | null
  cidade: string | null
  pastor_presidente: string | null
  tesoureiro: string | null
  data_inicio_atividade: string
  updated_at: string
}

export type LancamentoInput = Omit<Lancamento, 'id' | 'created_at' | 'updated_at' | 'categorias'>
export type ConfiguracaoInput = Omit<Configuracao, 'id' | 'updated_at'>
