import { capitalize, monthLabel, monthValue } from './format'
import type { Lancamento } from '../types'

export interface MonthOption {
  value: string
  label: string
}

function monthStart(value: string) {
  const normalized = value.length === 7 ? `${value}-01` : value
  const [year, month] = normalized.split('-').map(Number)
  return new Date(year, month - 1, 1)
}

export function getAvailableMonths(startDate?: string | null, entries: Lancamento[] = []): MonthOption[] {
  const now = new Date()
  const current = new Date(now.getFullYear(), now.getMonth(), 1)
  const earliestEntry = entries.length ? [...entries].sort((a, b) => a.data.localeCompare(b.data))[0]?.data : null
  const candidate = startDate || earliestEntry || monthValue(current)
  const parsedStart = monthStart(candidate)
  const start = Number.isNaN(parsedStart.getTime()) || parsedStart > current ? current : parsedStart
  const months: MonthOption[] = []
  const cursor = new Date(current)

  while (cursor >= start) {
    months.push({ value: monthValue(cursor), label: capitalize(monthLabel(cursor)) })
    cursor.setMonth(cursor.getMonth() - 1)
  }

  return months
}
