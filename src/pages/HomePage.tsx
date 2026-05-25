import BrandHeader from '../components/BrandHeader'
import { useSessionStore } from '../store/sessionStore'
import { useBrandStore } from '../store/brandStore'
import { useBrandNavigate } from '../hooks/useBrandNavigate'

export default function HomePage() {
  const brandNavigate = useBrandNavigate()
  const reset = useSessionStore((s) => s.reset)
  const ads = useBrandStore((s) => s.ads)

  const activeAds = ads.filter((ad) => ad.isActive)

  const handleMode = (mode: 'frame' | 'ai') => {
    reset()
    brandNavigate(mode === 'frame' ? '/frame/layout' : '/ai/concept')
  }

  return (
    <div className="flex flex-col min-h-screen">
      <BrandHeader />
      <main className="flex-1 flex flex-col items-center justify-center px-6 gap-8">
        {activeAds.length > 0 && (
          <div className="w-full max-w-sm flex flex-col gap-2">
            {activeAds.map((ad) =>
              ad.linkUrl ? (
                <a
                  key={ad.id}
                  href={ad.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-2xl overflow-hidden"
                >
                  <img src={ad.imageUrl} alt={ad.title ?? '광고'} className="w-full object-cover rounded-2xl" />
                </a>
              ) : (
                <div key={ad.id} className="w-full rounded-2xl overflow-hidden">
                  <img src={ad.imageUrl} alt={ad.title ?? '광고'} className="w-full object-cover rounded-2xl" />
                </div>
              )
            )}
          </div>
        )}

        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">나만의 브랜드 4컷</h2>
          <p className="text-gray-500 text-sm">어떤 방식으로 만들어볼까요?</p>
        </div>

        <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
          <button
            onClick={() => handleMode('frame')}
            aria-label="프레임으로 만들기"
            className="h-40 rounded-2xl border-2 border-gray-200 flex flex-col items-center justify-center gap-2 hover:border-[var(--brand-primary)] hover:bg-purple-50 transition-all"
          >
            <span className="text-3xl">🖼️</span>
            <span className="font-semibold text-gray-900">프레임으로 만들기</span>
            <span className="text-xs text-gray-400">8장 촬영 후 프레임 선택</span>
          </button>

          <button
            onClick={() => handleMode('ai')}
            aria-label="AI로 만들기"
            className="h-40 rounded-2xl border-2 border-gray-200 flex flex-col items-center justify-center gap-2 hover:border-[var(--brand-primary)] hover:bg-purple-50 transition-all"
          >
            <span className="text-3xl">✨</span>
            <span className="font-semibold text-gray-900">AI로 만들기</span>
            <span className="text-xs text-gray-400">AI가 브랜드 감성으로 변환</span>
          </button>
        </div>
      </main>
    </div>
  )
}
