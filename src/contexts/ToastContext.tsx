import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

interface Toast { id: number; message: string; type: 'success' | 'error' }
interface ToastContextValue { notify: (message: string, type?: Toast['type']) => void }
const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const remove = useCallback((id: number) => setToasts((old) => old.filter((t) => t.id !== id)), [])
  const notify = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Date.now()
    setToasts((old) => [...old, { id, message, type }])
    window.setTimeout(() => remove(id), 4200)
  }, [remove])

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
            {toast.type === 'success' ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-entry" /> : <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-exit" />}
            <p className="flex-1 text-sm font-medium text-slate-700">{toast.message}</p>
            <button onClick={() => remove(toast.id)} className="text-slate-400 hover:text-slate-700" aria-label="Fechar aviso"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast deve ser usado dentro de ToastProvider')
  return context
}
