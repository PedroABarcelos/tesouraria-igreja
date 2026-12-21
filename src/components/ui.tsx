import { LoaderCircle, X } from 'lucide-react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'

export const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 disabled:bg-slate-100'

export function Field({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>{children}{hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}{error && <span className="mt-1 block text-xs font-medium text-exit">{error}</span>}</label>
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) { return <input {...props} className={`${inputClass} ${props.className ?? ''}`} /> }
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className={`${inputClass} appearance-none bg-[linear-gradient(45deg,transparent_50%,#64748b_50%),linear-gradient(135deg,#64748b_50%,transparent_50%)] bg-[position:calc(100%-18px)_50%,calc(100%-13px)_50%] bg-[size:5px_5px,5px_5px] bg-no-repeat pr-10 ${props.className ?? ''}`} /> }

export function Button({ loading, variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }) {
  const styles = { primary: 'bg-brand text-white shadow-sm hover:bg-blue-700', secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50', danger: 'bg-exit text-white hover:bg-red-700', ghost: 'text-slate-600 hover:bg-slate-100' }
  return <button {...props} disabled={props.disabled || loading} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${props.className ?? ''}`}>{loading && <LoaderCircle className="h-4 w-4 animate-spin" />}{props.children}</button>
}

export function Modal({ open, title, onClose, children, size = 'md' }: { open: boolean; title: string; onClose: () => void; children: ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  if (!open) return null
  const sizes = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' }
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section className={`max-h-[94vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl ${sizes[size]}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6"><h2 id="modal-title" className="text-lg font-extrabold text-ink">{title}</h2><button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Fechar"><X className="h-5 w-5" /></button></header>
      {children}
    </section>
  </div>
}

export function Spinner({ label = 'Carregando...' }: { label?: string }) { return <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-slate-500"><LoaderCircle className="h-7 w-7 animate-spin text-brand" /><span className="text-sm font-medium">{label}</span></div> }

export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description: string }) { return <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center"><div className="mb-3 rounded-2xl bg-white p-3 text-slate-400 shadow-sm">{icon}</div><h3 className="font-bold text-slate-700">{title}</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p></div> }

export function Skeleton({ className = '' }: { className?: string }) { return <div className={`animate-pulse rounded-xl bg-slate-200 ${className}`} /> }
