import { useState } from 'react'
import { useSessionStore } from '../../store/sessionStore'
import { useBrandNavigate } from '../../hooks/useBrandNavigate'

export default function FramePreviewPage() {
  const brandNavigate = useBrandNavigate()
  const { selectedPhotos, selectedFrame, setFinalImageUrl } = useSessionStore()
  const [isLoading, setIsLoading] = useState(false)

  const handleConfirm = async () => {
    setIsLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    // mock: 첫번째 선택 사진을 완성 이미지로 사용
    setFinalImageUrl(selectedPhotos[0] || 'https://placehold.co/600x600/e8d5f5/6366f1?text=완성')
    setIsLoading(false)
    brandNavigate('/complete')
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center px-4 py-3 border-b">
        <h1 className="font-semibold text-gray-900">프레임 미리보기</h1>
      </header>
      <main className="flex-1 px-6 py-6 flex flex-col items-center gap-6">
        <div className="w-full max-w-[240px] mx-auto relative rounded-2xl overflow-hidden bg-gray-50" style={{ aspectRatio: '3/4' }}>
          <div className="grid grid-cols-1 grid-rows-4 gap-1 h-full p-2">
            {selectedPhotos.slice(0, 4).map((url, i) => (
              <div key={i} className="rounded-lg overflow-hidden bg-gray-200">
                <img src={url} className="w-full h-full object-cover" alt={`선택 사진 ${i+1}`} />
              </div>
            ))}
          </div>
          {selectedFrame && (
            <div className="absolute inset-0 pointer-events-none">
              <img src={selectedFrame.thumbnailUrl} className="w-full h-full object-contain opacity-60" alt="선택한 프레임" />
            </div>
          )}
        </div>

        <div className="flex gap-3 w-full">
          <button
            onClick={() => brandNavigate('/frame/select-frame')}
            className="flex-1 h-12 rounded-2xl border-2 border-gray-200 text-gray-600 text-sm font-medium"
          >
            프레임 다시 선택
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className="flex-1 h-12 rounded-2xl bg-[var(--brand-primary)] text-white text-sm font-medium disabled:opacity-60"
          >
            {isLoading ? '만드는 중…' : '이대로 만들기'}
          </button>
        </div>
      </main>

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          aria-label="이미지 생성 중"
          className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center gap-3 z-50"
        >
          <div className="w-12 h-12 border-4 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600 font-medium">이미지를 만들고 있어요…</p>
        </div>
      )}
    </div>
  )
}
