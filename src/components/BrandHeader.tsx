import { useBrandStore } from '../store/brandStore'

interface Props {
  showBack?: boolean
  onBack?: () => void
}

export default function BrandHeader({ showBack, onBack }: Props) {
  const brand = useBrandStore((s) => s.brand)

  const serviceName = brand?.serviceName ?? '브랜드 포토부스'
  const logoUrl = brand?.logoUrl ?? null

  return (
    <header className="relative flex items-center justify-center px-4 py-3 border-b border-gray-100 bg-white">
      {showBack && (
        <button
          onClick={onBack}
          className="absolute left-4 text-gray-500 hover:text-gray-800 transition-colors"
          aria-label="뒤로 가기"
        >
          <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5L7 10l5 5" />
          </svg>
        </button>
      )}
      {logoUrl ? (
        <img src={logoUrl} alt={`${serviceName} 로고`} className="h-8 object-contain max-w-[160px]" />
      ) : (
        <div className="h-8 px-4 rounded-full bg-[var(--brand-primary)] flex items-center">
          <span className="text-white text-sm font-bold">{serviceName}</span>
        </div>
      )}
    </header>
  )
}
