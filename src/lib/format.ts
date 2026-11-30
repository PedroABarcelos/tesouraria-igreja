import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const formatDate = (date: string) => format(parseISO(date), "dd 'de' MMM, yyyy", { locale: ptBR })
export const formatShortDate = (date: string) => format(parseISO(date), 'dd/MM/yyyy')
export const monthLabel = (date: Date) => format(date, 'MMMM yyyy', { locale: ptBR })
export const monthValue = (date: Date) => format(date, 'yyyy-MM')
export const today = () => format(new Date(), 'yyyy-MM-dd')
export const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

export function parseCurrency(value: string) {
  return Number(value.replace(/\D/g, '')) / 100
}

export function currencyInput(value: number | string) {
  const cents = typeof value === 'number' ? Math.round(value * 100) : Number(value.replace(/\D/g, ''))
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
