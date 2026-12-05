interface BrandMarkProps {
  tone?: 'light' | 'dark'
  compact?: boolean
  className?: string
}

export function BrandMark({ tone = 'dark', compact = false, className = '' }: BrandMarkProps) {
  const primary = tone === 'light' ? 'text-[#F7EFE3]' : 'text-ink'
  const accent = tone === 'light' ? 'text-[#D7A04A]' : 'text-brand'

  return (
    <div className={`inline-flex items-center gap-3 ${className}`} aria-label="BALM Church">
      <svg viewBox="0 0 40 48" className={`shrink-0 ${compact ? 'h-9 w-8' : 'h-12 w-10'} ${accent}`} aria-hidden="true">
        <path fill="currentColor" d="M20 1.5S4.7 18.7 4.7 29.4a15.3 15.3 0 0 0 30.6 0C35.3 18.7 20 1.5 20 1.5Z" />
        <path d="M11.7 29.4c2.8-3 5.3-3 8.2 0 2.9 3 5.5 3 8.4 0" fill="none" stroke={tone === 'light' ? '#F7EFE3' : '#F6EEE2'} strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <div className={primary}>
        <div className={`${compact ? 'text-xl' : 'text-3xl'} font-black leading-none tracking-[-0.045em]`}>BALM</div>
        <div className={`${compact ? 'mt-1 text-[0.55rem]' : 'mt-1.5 text-[0.65rem]'} font-bold tracking-[0.42em]`}>CHURCH</div>
      </div>
    </div>
  )
}
