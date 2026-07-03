import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), 'MMM d, yyyy')
}

export function formatDateRelative(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatSalary(min?: number, max?: number, currency = 'RWF'): string {
  if (!min && !max) return 'Not specified'
  const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(0)}K` : `${n}`
  if (min && max) return `${currency} ${fmt(min)} – ${fmt(max)}`
  if (min) return `From ${currency} ${fmt(min)}`
  return `Up to ${currency} ${fmt(max!)}`
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
}

export function scoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-600'
  if (score >= 65) return 'text-blue-600'
  if (score >= 45) return 'text-amber-600'
  return 'text-red-600'
}

export function scoreBg(score: number): string {
  if (score >= 80) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (score >= 65) return 'bg-blue-50 text-blue-700 border-blue-200'
  if (score >= 45) return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-red-50 text-red-700 border-red-200'
}

export function recommendationLabel(r: string): string {
  const map: Record<string, string> = {
    strong_yes: 'Strong Yes', yes: 'Yes', maybe: 'Maybe', no: 'No'
  }
  return map[r] || r
}

export function truncate(str: string, n = 100): string {
  return str.length > n ? str.slice(0, n) + '…' : str
}

export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'object' && err !== null) {
    const e = err as any
    return e?.response?.data?.message || e?.message || 'Something went wrong'
  }
  return 'Something went wrong'
}
