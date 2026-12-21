interface BrandMarkProps {
  tone?: 'light' | 'dark'
  compact?: boolean
  className?: string
}

export function BrandMark({ tone = 'dark', compact = false, className = '' }: BrandMarkProps) {
  const primary = tone === 'light' ? 'text-white' : 'text-ink'
  const accent = tone === 'light' ? 'text-blue-300' : 'text-brand'

  return (
    <div className={`inline-flex items-center gap-3 ${className}`} aria-label="Clareza Gestão Financeira">
      <svg viewBox="0 0 44 44" className={`shrink-0 ${compact ? 'h-9 w-9' : 'h-12 w-12'} ${accent}`} aria-hidden="true">
        <rect width="44" height="44" rx="13" fill="currentColor" />
        <path d="M12.5 29.5V23m9.5 6.5V15m9.5 14.5V19" fill="none" stroke={tone === 'light' ? '#10253F' : '#FFFFFF'} strokeWidth="4" strokeLinecap="round" />
        <path d="m12.5 17 7-4.5 5.5 3 7-6" fill="none" stroke={tone === 'light' ? '#FFFFFF' : '#BFD4FF'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className={primary}>
        <div className={`${compact ? 'text-xl' : 'text-3xl'} font-black leading-none tracking-[-0.045em]`}>CLAREZA</div>
        <div className={`${compact ? 'mt-1 text-[0.5rem]' : 'mt-1.5 text-[0.62rem]'} font-bold tracking-[0.27em] opacity-65`}>GESTÃO FINANCEIRA</div>
      </div>
    </div>
  )
}
